import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, MaxLength } from 'class-validator';

@InputType()
export class LoginInput {
	@IsNotEmpty()
	@MaxLength(30)
	@Field(() => String)
	memberNick: string;

	@IsNotEmpty()
	@MaxLength(72) // bcrypt ignores everything after 72 bytes
	@Field(() => String)
	memberPassword: string;
}
