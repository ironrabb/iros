import { Field, InputType } from '@nestjs/graphql';
import { IsIn, IsNotEmpty, IsOptional, Length, Matches, MaxLength } from 'class-validator';
import { availableMemberSorts, phonePattern } from '../../config';
import { Direction } from '../../enums/common.enum';
import { OrdinaryInquiry } from '../common.input';

@InputType()
export class MemberInput {
	@IsNotEmpty()
	@Length(3, 20)
	@Matches(/^\w+$/, { message: 'memberNick can only contain latin letters, digits and _' })
	@Field(() => String)
	memberNick: string;

	@IsNotEmpty()
	@Length(8, 72) // bcrypt ignores everything after 72 bytes
	@Field(() => String)
	memberPassword: string;

	@IsNotEmpty()
	@Matches(phonePattern, { message: 'memberPhone must be a valid phone number' })
	@Field(() => String)
	memberPhone: string;
}

@InputType()
export class LoginInput {
	@IsNotEmpty()
	@MaxLength(30)
	@Field(() => String)
	memberNick: string;

	@IsNotEmpty()
	@MaxLength(72)
	@Field(() => String)
	memberPassword: string;
}

@InputType()
export class MembersInquiry extends OrdinaryInquiry {
	@IsOptional()
	@IsIn(availableMemberSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsOptional()
	@MaxLength(50)
	@Field(() => String, { nullable: true, description: 'Part of a nickname or of a phone number' })
	text?: string;
}
