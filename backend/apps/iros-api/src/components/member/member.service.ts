import { Injectable } from '@nestjs/common';

@Injectable()
export class MemberService {
	public async login(): Promise<string> {
		return 'login executed!';
	}
}
