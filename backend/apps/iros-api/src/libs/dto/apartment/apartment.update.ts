import { Field, InputType } from '@nestjs/graphql';
import { IsInt, IsNotEmpty, IsOptional, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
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
