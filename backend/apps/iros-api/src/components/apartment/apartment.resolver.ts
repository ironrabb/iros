import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ApartmentService } from './apartment.service';
import { Apartment, ApartmentBuyer, Apartments } from '../../libs/dto/apartment/apartment';
import { ApartmentsInquiry } from '../../libs/dto/apartment/apartment.input';
import { ApartmentUpdate, BuyerUpdate } from '../../libs/dto/apartment/apartment.update';
import { MemberType } from '../../libs/enums/member.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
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

	/** ADMIN **/
	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Apartment)
	public async updateApartmentByAdmin(@Args('input') input: ApartmentUpdate): Promise<Apartment> {
		console.log('Mutation: updateApartmentByAdmin');
		input._id = shapeIntoMongoObjectId(input._id);
		return await this.apartmentService.updateApartmentByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Query(() => [ApartmentBuyer])
	public async getBuyersByAdmin(): Promise<ApartmentBuyer[]> {
		console.log('Query: getBuyersByAdmin');
		return await this.apartmentService.getBuyersByAdmin();
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => ApartmentBuyer)
	public async updateBuyerByAdmin(@Args('input') input: BuyerUpdate): Promise<ApartmentBuyer> {
		console.log('Mutation: updateBuyerByAdmin');
		input._id = shapeIntoMongoObjectId(input._id);
		return await this.apartmentService.updateBuyerByAdmin(input);
	}
}
