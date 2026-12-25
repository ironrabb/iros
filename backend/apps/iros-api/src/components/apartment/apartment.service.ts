import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Apartment, Apartments } from '../../libs/dto/apartment/apartment';
import { ApartmentsInquiry } from '../../libs/dto/apartment/apartment.input';
import { Direction, Message } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import { lookupLayout } from '../../libs/config';

@Injectable()
export class ApartmentService {
	constructor(@InjectModel('Apartment') private readonly apartmentModel: Model<Apartment>) {}

	public async getApartment(apartmentId: ObjectId): Promise<Apartment> {
		const result = await this.apartmentModel
			.aggregate([{ $match: { _id: apartmentId } }, lookupLayout, { $unwind: '$layoutData' }])
			.exec();
		if (!result.length) throw new NotFoundException(Message.NO_DATA_FOUND);
		return result[0];
	}

	public async getApartments(input: ApartmentsInquiry): Promise<Apartments> {
		const { floorList, statusList } = input.search;
		const match: T = {};
		// _id keeps pages stable when several apartments share the same sort value
		const sort: T = { [input.sort ?? 'apartmentNumber']: input.direction ?? Direction.ASC, _id: 1 };

		if (floorList) match.apartmentFloor = { $in: floorList };
		if (statusList) match.apartmentStatus = { $in: statusList };

		const result = await this.apartmentModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupLayout,
							{ $unwind: '$layoutData' },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		return result[0];
	}
}
