import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Inquiries, Inquiry } from '../../libs/dto/inquiry/inquiry';
import { OrdinaryInquiry } from '../../libs/dto/common.input';
import { InquiriesInquiry, InquiryInput } from '../../libs/dto/inquiry/inquiry.input';
import { InquiryUpdate } from '../../libs/dto/inquiry/inquiry.update';
import { Direction, Message } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import { lookupApartment, searchMatch } from '../../libs/config';
import { ApartmentService } from '../apartment/apartment.service';

@Injectable()
export class InquiryService {
	constructor(
		@InjectModel('Inquiry') private readonly inquiryModel: Model<Inquiry>,
		private readonly apartmentService: ApartmentService,
	) {}

	public async createInquiry(input: InquiryInput, memberId?: ObjectId): Promise<Inquiry> {
		await this.apartmentService.getApartment(input.apartmentId); // throws if there is no such apartment
		try {
			return await this.inquiryModel.create({ ...input, memberId });
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.CREATE_FAILED);
		}
	}

	public async getMyInquiries(memberId: ObjectId, input: OrdinaryInquiry): Promise<Inquiries> {
		return await this.findInquiries({ memberId }, input);
	}

	public async getAllInquiriesByAdmin(input: InquiriesInquiry): Promise<Inquiries> {
		const match = searchMatch(input.text, 'inquiryName', 'inquiryPhone');
		if (input.status) match.inquiryStatus = input.status;
		return await this.findInquiries(match, input);
	}

	private async findInquiries(match: T, input: OrdinaryInquiry): Promise<Inquiries> {
		const result = await this.inquiryModel
			.aggregate([
				{ $match: match },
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

	public async updateInquiryByAdmin({ _id, inquiryStatus }: InquiryUpdate): Promise<Inquiry> {
		const result = await this.inquiryModel.findByIdAndUpdate(_id, { inquiryStatus }, { new: true }).exec();
		if (!result) throw new NotFoundException(Message.NO_DATA_FOUND);
		return result;
	}

	public async deleteByMember(memberId: ObjectId): Promise<void> {
		await this.inquiryModel.deleteMany({ memberId }).exec();
	}
}
