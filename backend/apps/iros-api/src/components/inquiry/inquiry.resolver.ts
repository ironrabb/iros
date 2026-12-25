import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { InquiryService } from './inquiry.service';
import { Inquiry } from '../../libs/dto/inquiry/inquiry';
import { InquiryInput } from '../../libs/dto/inquiry/inquiry.input';
import { MemberType } from '../../libs/enums/member.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class InquiryResolver {
	constructor(private readonly inquiryService: InquiryService) {}

	@Mutation(() => Inquiry)
	public async createInquiry(@Args('input') input: InquiryInput): Promise<Inquiry> {
		console.log('Mutation: createInquiry');
		input.apartmentId = shapeIntoMongoObjectId(input.apartmentId);
		return await this.inquiryService.createInquiry(input);
	}

	/** ADMIN **/
	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Query(() => String)
	public async getAllInquiriesByAdmin(): Promise<string> {
		console.log('Query: getAllInquiriesByAdmin');
		return await this.inquiryService.getAllInquiriesByAdmin();
	}
}
