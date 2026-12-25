import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Member } from '../../libs/dto/member/member';
import { Message } from '../../libs/enums/common.enum';

@Injectable()
export class AuthService {
	constructor(private readonly jwtService: JwtService) {}

	public async hashPassword(password: string): Promise<string> {
		return await bcrypt.hash(password, 10);
	}

	public async comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
		return await bcrypt.compare(password, hashedPassword);
	}

	public async createToken({ _id, memberNick, memberType }: Member): Promise<string> {
		return await this.jwtService.signAsync({ _id, memberNick, memberType });
	}

	public async verifyToken(token: string): Promise<Member> {
		try {
			return await this.jwtService.verifyAsync<Member>(token);
		} catch {
			throw new UnauthorizedException(Message.NOT_AUTHENTICATED);
		}
	}
}
