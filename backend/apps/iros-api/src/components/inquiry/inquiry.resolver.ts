import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { minutes, Throttle } from '@nestjs/throttler';
import { InquiryService } from './inquiry.service';
import { Inquiries, Inquiry } from '../../libs/dto/inquiry/inquiry';
import { OrdinaryInquiry } from '../../libs/dto/common.input';
import { InquiryInput } from '../../libs/dto/inquiry/inquiry.input';
import { InquiryUpdate } from '../../libs/dto/inquiry/inquiry.update';
import { MemberType } from '../../libs/enums/member.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { GqlThrottlerGuard } from '../auth/guards/gql-throttler.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class InquiryResolver {
	constructor(private readonly inquiryService: InquiryService) {}

	@Throttle({ default: { ttl: minutes(10), limit: 5 } })
	@UseGuards(GqlThrottlerGuard)
	@Mutation(() => Inquiry)
	public async createInquiry(@Args('input') input: InquiryInput): Promise<Inquiry> {
		console.log('Mutation: createInquiry');
		input.apartmentId = shapeIntoMongoObjectId(input.apartmentId);
		return await this.inquiryService.createInquiry(input);
	}

	/** ADMIN **/
	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Query(() => Inquiries)
	public async getAllInquiriesByAdmin(@Args('input') input: OrdinaryInquiry): Promise<Inquiries> {
		console.log('Query: getAllInquiriesByAdmin');
		return await this.inquiryService.getAllInquiriesByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Inquiry)
	public async updateInquiryByAdmin(@Args('input') input: InquiryUpdate): Promise<Inquiry> {
		console.log('Mutation: updateInquiryByAdmin');
		input._id = shapeIntoMongoObjectId(input._id);
		return await this.inquiryService.updateInquiryByAdmin(input);
	}
}
