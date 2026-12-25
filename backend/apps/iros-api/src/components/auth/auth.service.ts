import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Member } from '../../libs/dto/member/member';

@Injectable()
export class AuthService {
	constructor(private readonly jwtService: JwtService) {}

	public async comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
		return await bcrypt.compare(password, hashedPassword);
	}

	public async createToken({ _id, memberNick, memberType }: Member): Promise<string> {
		return await this.jwtService.signAsync({ _id, memberNick, memberType });
	}
}
