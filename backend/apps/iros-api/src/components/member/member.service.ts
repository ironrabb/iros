import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member';
import { LoginInput } from '../../libs/dto/member/member.input';
import { Message } from '../../libs/enums/common.enum';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class MemberService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly authService: AuthService,
	) {}

	public async login(input: LoginInput): Promise<Member> {
		const { memberNick, memberPassword } = input;
		const member = await this.memberModel.findOne({ memberNick }).select('+memberPassword').lean<Member>().exec();

		// One message for both cases, so nobody can find out which nicks exist
		if (!member || !(await this.authService.comparePasswords(memberPassword, member.memberPassword)))
			throw new UnauthorizedException(Message.WRONG_NICK_OR_PASSWORD);

		member.accessToken = await this.authService.createToken(member);
		return member;
	}
}
