import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { minutes, Throttle } from '@nestjs/throttler';
import { ObjectId } from 'mongoose';
import { MemberService } from './member.service';
import { shapeIntoMongoObjectId } from '../../libs/config';
import { OrdinaryInquiry } from '../../libs/dto/common.input';
import { Member, Members } from '../../libs/dto/member/member';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { MemberUpdate } from '../../libs/dto/member/member.update';
import { MemberType } from '../../libs/enums/member.enum';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { GqlThrottlerGuard } from '../auth/guards/gql-throttler.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@Resolver()
export class MemberResolver {
	constructor(private readonly memberService: MemberService) {}

	@Throttle({ default: { ttl: minutes(10), limit: 5 } })
	@UseGuards(GqlThrottlerGuard)
	@Mutation(() => Member)
	public async signup(@Args('input') input: MemberInput): Promise<Member> {
		console.log('Mutation: signup');
		return await this.memberService.signup(input);
	}

	@UseGuards(GqlThrottlerGuard)
	@Mutation(() => Member)
	public async login(@Args('input') input: LoginInput): Promise<Member> {
		console.log('Mutation: login');
		return await this.memberService.login(input);
	}

	/** ADMIN **/
	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Query(() => Members)
	public async getAllMembersByAdmin(@Args('input') input: OrdinaryInquiry): Promise<Members> {
		console.log('Query: getAllMembersByAdmin');
		return await this.memberService.getAllMembersByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Member)
	public async updateMemberByAdmin(
		@Args('input') input: MemberUpdate,
		@AuthMember('_id') adminId: ObjectId,
	): Promise<Member> {
		console.log('Mutation: updateMemberByAdmin');
		input._id = shapeIntoMongoObjectId(input._id);
		return await this.memberService.updateMemberByAdmin(adminId, input);
	}
}
