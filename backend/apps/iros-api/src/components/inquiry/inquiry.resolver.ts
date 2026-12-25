import { Mutation, Query, Resolver } from '@nestjs/graphql';
import { InquiryService } from './inquiry.service';

@Resolver()
export class InquiryResolver {
	constructor(private readonly inquiryService: InquiryService) {}

	@Mutation(() => String)
	public async createInquiry(): Promise<string> {
		console.log('Mutation: createInquiry');
		return await this.inquiryService.createInquiry();
	}

	/** ADMIN **/
	@Query(() => String)
	public async getAllInquiriesByAdmin(): Promise<string> {
		console.log('Query: getAllInquiriesByAdmin');
		return await this.inquiryService.getAllInquiriesByAdmin();
	}
}
