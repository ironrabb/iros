import { Mutation, Resolver } from '@nestjs/graphql';
import { MemberService } from './member.service';

@Resolver()
export class MemberResolver {
	constructor(private readonly memberService: MemberService) {}

	@Mutation(() => String)
	public async login(): Promise<string> {
		console.log('Mutation: login');
		return await this.memberService.login();
	}
}
