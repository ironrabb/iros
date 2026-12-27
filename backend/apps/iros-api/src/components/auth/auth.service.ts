import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { Member } from '../../libs/dto/member/member';
import { Message } from '../../libs/enums/common.enum';
import { MemberStatus } from '../../libs/enums/member.enum';

@Injectable()
export class AuthService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly jwtService: JwtService,
	) {}

	public async hashPassword(password: string): Promise<string> {
		return await bcrypt.hash(password, 10);
	}

	public async comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
		return await bcrypt.compare(password, hashedPassword);
	}

	public async createToken({ _id, memberNick, memberType, tokenVersion }: Member): Promise<string> {
		return await this.jwtService.signAsync({ _id, memberNick, memberType, tokenVersion });
	}

	public async verifyToken(token: string): Promise<Member> {
		const payload = await this.jwtService.verifyAsync<Member>(token).catch((): null => null);
		// Read the member from the database, so a block or a new role works at once and not when the token expires
		const member = payload && (await this.memberModel.findById(payload._id).exec());
		// Tokens from before this field have no version
		if (member?.memberStatus !== MemberStatus.ACTIVE || (payload.tokenVersion ?? 0) !== member.tokenVersion)
			throw new UnauthorizedException(Message.NOT_AUTHENTICATED);
		return member;
	}
}
