import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Inquiries, Inquiry } from '../../libs/dto/inquiry/inquiry';
import { AllInquiriesInquiry, InquiryInput } from '../../libs/dto/inquiry/inquiry.input';
import { Direction, Message } from '../../libs/enums/common.enum';
import { lookupApartment } from '../../libs/config';
import { ApartmentService } from '../apartment/apartment.service';

@Injectable()
export class InquiryService {
	constructor(
		@InjectModel('Inquiry') private readonly inquiryModel: Model<Inquiry>,
		private readonly apartmentService: ApartmentService,
	) {}

	// shortcut: no rate limit, add one before the site goes public
	public async createInquiry(input: InquiryInput): Promise<Inquiry> {
		await this.apartmentService.getApartment(input.apartmentId); // throws if there is no such apartment
		try {
			return await this.inquiryModel.create(input);
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.CREATE_FAILED);
		}
	}

	public async getAllInquiriesByAdmin(input: AllInquiriesInquiry): Promise<Inquiries> {
		const result = await this.inquiryModel
			.aggregate([
				{ $sort: { createdAt: Direction.DESC, _id: Direction.DESC } },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupApartment,
							{ $set: { apartmentNumber: { $first: '$apartmentData.apartmentNumber' } } },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		return result[0];
	}
}
