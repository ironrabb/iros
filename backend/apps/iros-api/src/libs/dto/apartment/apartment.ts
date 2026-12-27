import { Field, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { ApartmentStatus } from '../../enums/apartment.enum';
import { Layout } from '../layout/layout';

@ObjectType()
export class Apartment {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => Int)
	apartmentNumber: number;

	@Field(() => Int)
	apartmentFloor: number;

	@Field(() => Number)
	apartmentPrice: number;

	@Field(() => ApartmentStatus)
	apartmentStatus: ApartmentStatus;

	@Field(() => String)
	layoutId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** from aggregation **/

	@Field(() => Layout)
	layoutData?: Layout;
}

/** Person who bought the apartment, _id is the id of the apartment **/
@ObjectType()
export class ApartmentBuyer {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => String)
	buyerName: string;

	@Field(() => String, { nullable: true })
	buyerPhone?: string;
}

@ObjectType()
export class TotalCounter {
	@Field(() => Int, { nullable: true })
	total: number;
}

@ObjectType()
export class Apartments {
	@Field(() => [Apartment])
	list: Apartment[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
