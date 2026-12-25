import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Length, Matches, Max, MaxLength, Min } from 'class-validator';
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

@InputType()
export class AllInquiriesInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Max(100)
	@Field(() => Int)
	limit: number;
}
