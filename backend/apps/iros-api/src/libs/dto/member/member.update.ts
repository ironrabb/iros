import { Field, InputType, PickType } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Length, Matches, MaxLength } from 'class-validator';
import { ObjectId } from 'mongoose';
import { MemberInput } from './member.input';
import { phonePattern } from '../../config';
import { MemberStatus, MemberType } from '../../enums/member.enum';

@InputType()
export class ProfileUpdate extends PickType(MemberInput, ['memberNick', 'memberPhone'] as const) {}

@InputType()
export class PasswordUpdate {
	@IsNotEmpty()
	@MaxLength(72)
	@Field(() => String)
	currentPassword: string;

	@IsNotEmpty()
	@Length(8, 72) // bcrypt ignores everything after 72 bytes
	@Field(() => String)
	newPassword: string;
}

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
	@Matches(phonePattern, { message: 'memberPhone must be a valid phone number' })
	@Field(() => String, { nullable: true })
	memberPhone?: string;

	@IsOptional()
	@Field(() => MemberType, { nullable: true })
	memberType?: MemberType;

	@IsOptional()
	@Field(() => MemberStatus, { nullable: true })
	memberStatus?: MemberStatus;
}
