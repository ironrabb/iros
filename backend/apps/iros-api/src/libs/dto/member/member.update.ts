import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Length, Matches } from 'class-validator';
import { ObjectId } from 'mongoose';
import { MemberStatus, MemberType } from '../../enums/member.enum';

@InputType()
export class MemberUpdate {
	@IsNotEmpty()
	@Field(() => String)
	_id: ObjectId;

	@IsOptional()
	@Length(3, 20)
	@Matches(/^\w+$/, { message: 'memberNick can only contain latin letters, digits and _' })
	@Field(() => String, { nullable: true })
	memberNick?: string;

	@IsOptional()
	@Field(() => MemberType, { nullable: true })
	memberType?: MemberType;

	@IsOptional()
	@Field(() => MemberStatus, { nullable: true })
	memberStatus?: MemberStatus;
}
