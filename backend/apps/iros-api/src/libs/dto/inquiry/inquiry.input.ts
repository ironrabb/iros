import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Length, Matches, MaxLength } from 'class-validator';
import { ObjectId } from 'mongoose';

@InputType()
export class InquiryInput {
	@IsNotEmpty()
	@Length(2, 50)
	@Field(() => String)
	inquiryName: string;

	@IsNotEmpty()
	@Matches(/^\+?\d[\d ()-]{6,19}$/, { message: 'inquiryPhone must be a valid phone number' })
	@Field(() => String)
	inquiryPhone: string;

	@IsOptional()
	@MaxLength(500)
	@Field(() => String, { nullable: true })
	inquiryMessage?: string;

	@IsNotEmpty()
	@Field(() => String)
	apartmentId: ObjectId;
}
