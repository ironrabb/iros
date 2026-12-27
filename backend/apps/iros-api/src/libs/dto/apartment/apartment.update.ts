import { Field, InputType } from '@nestjs/graphql';
import { IsInt, IsNotEmpty, IsOptional, Length, Matches, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
import { phonePattern } from '../../config';
import { ApartmentStatus } from '../../enums/apartment.enum';

@InputType()
export class ApartmentUpdate {
	@IsNotEmpty()
	@Field(() => String)
	_id: ObjectId;

	@IsOptional()
	@Field(() => ApartmentStatus, { nullable: true })
	apartmentStatus?: ApartmentStatus;

	@IsOptional()
	@IsInt()
	@Min(1)
	@Field(() => Number, { nullable: true })
	apartmentPrice?: number;
}

@InputType()
export class BuyerUpdate {
	@IsNotEmpty()
	@Field(() => String)
	_id: ObjectId;

	@IsNotEmpty()
	@Length(2, 50)
	@Field(() => String)
	buyerName: string;

	@IsOptional()
	@Matches(phonePattern, { message: 'buyerPhone must be a valid phone number' })
	@Field(() => String, { nullable: true })
	buyerPhone?: string;
}
