import { Field, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';

@ObjectType()
export class Inquiry {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => String)
	inquiryName: string;

	@Field(() => String)
	inquiryPhone: string;

	@Field(() => String, { nullable: true })
	inquiryMessage?: string;

	@Field(() => String)
	apartmentId: ObjectId;

	@Field(() => Date)
	createdAt: Date;
}
