import { Field, InputType, Int } from '@nestjs/graphql';
import { IsIn, IsNotEmpty, IsOptional, Max, Min } from 'class-validator';
import { ApartmentStatus } from '../../enums/apartment.enum';
import { Direction } from '../../enums/common.enum';
import { availableApartmentSorts } from '../../config';

@InputType()
class APTSearch {
	@IsOptional()
	@Field(() => [Int], { nullable: true })
	floorList?: number[];

	@IsOptional()
	@Field(() => [ApartmentStatus], { nullable: true })
	statusList?: ApartmentStatus[];
}

@InputType()
export class ApartmentsInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Max(100)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availableApartmentSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@Field(() => APTSearch)
	search: APTSearch;
}
