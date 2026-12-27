import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Length, Matches, MaxLength } from 'class-validator';
import { ObjectId } from 'mongoose';
import { phonePattern } from '../../config';
import { InquiryStatus } from '../../enums/inquiry.enum';
import { OrdinaryInquiry } from '../common.input';

@InputType()
export class InquiryInput {
	@IsNotEmpty()
	@Length(2, 50)
	@Field(() => String)
	inquiryName: string;

	@IsNotEmpty()
	@Matches(phonePattern, { message: 'inquiryPhone must be a valid phone number' })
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
export class InquiriesInquiry extends OrdinaryInquiry {
	@IsOptional()
	@MaxLength(50)
	@Field(() => String, { nullable: true, description: 'Part of a name or of a phone number' })
	text?: string;

	@IsOptional()
	@Field(() => InquiryStatus, { nullable: true })
	status?: InquiryStatus;
}
