import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { Message } from '../../libs/enums/common.enum';
import { MemberStatus, MemberType } from '../../libs/enums/member.enum';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class MemberService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly authService: AuthService,
	) {}

	public async signup({ memberNick, memberPassword }: MemberInput): Promise<Member> {
		const hashedPassword = await this.authService.hashPassword(memberPassword);
		try {
			const member = await this.memberModel.create({
				memberNick,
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
}
