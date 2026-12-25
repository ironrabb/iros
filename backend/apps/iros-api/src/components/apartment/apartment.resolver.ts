import { Args, Query, Resolver } from '@nestjs/graphql';
import { ApartmentService } from './apartment.service';
import { Apartment, Apartments } from '../../libs/dto/apartment/apartment';
import { ApartmentsInquiry } from '../../libs/dto/apartment/apartment.input';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class ApartmentResolver {
	constructor(private readonly apartmentService: ApartmentService) {}

	@Query(() => Apartment)
	public async getApartment(@Args('apartmentId') input: string): Promise<Apartment> {
		console.log('Query: getApartment');
		const apartmentId = shapeIntoMongoObjectId(input);
		return await this.apartmentService.getApartment(apartmentId);
	}

	@Query(() => Apartments)
	public async getApartments(@Args('input') input: ApartmentsInquiry): Promise<Apartments> {
		console.log('Query: getApartments');
		return await this.apartmentService.getApartments(input);
	}
}
