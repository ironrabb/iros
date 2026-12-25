import { Field, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { InquiryStatus } from '../../enums/inquiry.enum';
import { TotalCounter } from '../apartment/apartment';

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

	@Field(() => InquiryStatus)
	inquiryStatus: InquiryStatus;

	@Field(() => String)
	apartmentId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	/** from aggregation **/

	@Field(() => Int, { nullable: true })
	apartmentNumber?: number;
}

@ObjectType()
export class Inquiries {
	@Field(() => [Inquiry])
	list: Inquiry[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
