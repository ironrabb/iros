import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
	UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Member, Members } from '../../libs/dto/member/member';
import { LoginInput, MemberInput, MembersInquiry } from '../../libs/dto/member/member.input';
import { MemberUpdate, PasswordUpdate, ProfileUpdate } from '../../libs/dto/member/member.update';
import { Direction, Message } from '../../libs/enums/common.enum';
import { MemberStatus, MemberType } from '../../libs/enums/member.enum';
import { searchMatch } from '../../libs/config';
import { AuthService } from '../auth/auth.service';
import { InquiryService } from '../inquiry/inquiry.service';
import { LikeService } from '../like/like.service';

@Injectable()
export class MemberService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly authService: AuthService,
		private readonly inquiryService: InquiryService,
		private readonly likeService: LikeService,
	) {}

	public async signup({ memberNick, memberPhone, memberPassword }: MemberInput): Promise<Member> {
		const hashedPassword = await this.authService.hashPassword(memberPassword);
		try {
			const member = await this.memberModel.create({
				memberNick,
				memberPhone,
				memberPassword: hashedPassword,
				memberType: MemberType.USER, // admins are created only by the seed script
			});
			member.accessToken = await this.authService.createToken(member);
			return member;
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			// 11000 is the MongoDB duplicate key code
			throw new BadRequestException(err.code === 11000 ? Message.USED_MEMBER_NICK : Message.CREATE_FAILED);
		}
	}

	public async login(input: LoginInput): Promise<Member> {
		const { memberNick, memberPassword } = input;
		const member = await this.memberModel.findOne({ memberNick }).select('+memberPassword').exec();

		// One message for both cases, so nobody can find out which nicks exist
		if (!member || !(await this.authService.comparePasswords(memberPassword, member.memberPassword)))
			throw new UnauthorizedException(Message.WRONG_NICK_OR_PASSWORD);

		if (member.memberStatus !== MemberStatus.ACTIVE) throw new ForbiddenException(Message.BLOCKED_USER);

		member.accessToken = await this.authService.createToken(member);
		return member;
	}

	public async updateMyPassword(memberId: ObjectId, { currentPassword, newPassword }: PasswordUpdate): Promise<Member> {
		const { memberPassword } = await this.memberModel.findById(memberId).select('+memberPassword').exec();
		// Not UNAUTHENTICATED: the member is signed in, only the typed password is wrong
		if (!(await this.authService.comparePasswords(currentPassword, memberPassword)))
			throw new ForbiddenException(Message.WRONG_PASSWORD);

		const update = {
			memberPassword: await this.authService.hashPassword(newPassword),
			$inc: { tokenVersion: 1 }, // signs out every other device
		};
		const member = await this.memberModel.findByIdAndUpdate(memberId, update, { new: true }).exec();
		member.accessToken = await this.authService.createToken(member);
		return member;
	}

	public async getAllMembersByAdmin({ page, limit, sort, direction, text }: MembersInquiry): Promise<Members> {
		const match = searchMatch(text, 'memberNick', 'memberPhone');
		const [list, total] = await Promise.all([
			this.memberModel
				.find(match)
				.collation({ locale: 'en' }) // a before B
				.sort({ [sort ?? 'createdAt']: direction ?? Direction.DESC, _id: Direction.DESC })
				.skip((page - 1) * limit)
				.limit(limit)
				.exec(),
			this.memberModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	public async updateMemberByAdmin(adminId: ObjectId, { _id, ...update }: MemberUpdate): Promise<Member> {
		// Admins cannot change themselves, so at least one active admin always remains
		if (String(_id) === String(adminId)) throw new ForbiddenException(Message.NOT_ALLOWED_REQUEST);
		return await this.updateMember(_id, update);
	}

	public async updateMember(_id: ObjectId, update: ProfileUpdate | Omit<MemberUpdate, '_id'>): Promise<Member> {
		let result: Member;
		try {
			// runValidators: an explicit null must not erase the role or the status
			result = await this.memberModel.findByIdAndUpdate(_id, update, { new: true, runValidators: true }).exec();
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(err.code === 11000 ? Message.USED_MEMBER_NICK : Message.UPDATE_FAILED);
		}
		if (!result) throw new NotFoundException(Message.NO_DATA_FOUND);
		return result;
	}

	public async deleteMemberByAdmin(memberId: ObjectId): Promise<Member> {
		const member = await this.memberModel.findById(memberId).exec();
		if (!member) throw new NotFoundException(Message.NO_DATA_FOUND);
		// Also keeps the admin from deleting the own account
		if (member.memberType === MemberType.ADMIN) throw new ForbiddenException(Message.NOT_ALLOWED_REQUEST);

		// The member goes last, so a delete that failed halfway can be repeated
		await this.likeService.deleteByMember(memberId);
		await this.inquiryService.deleteByMember(memberId);
		await this.memberModel.deleteOne({ _id: memberId }).exec();
		return member;
	}
}
