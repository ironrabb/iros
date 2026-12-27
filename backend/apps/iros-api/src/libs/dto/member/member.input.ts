import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, Length, Matches, MaxLength } from 'class-validator';
import { phonePattern } from '../../config';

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
