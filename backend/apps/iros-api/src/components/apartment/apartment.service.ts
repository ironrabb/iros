import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Apartment, ApartmentBuyer, Apartments } from '../../libs/dto/apartment/apartment';
import { ApartmentsInquiry } from '../../libs/dto/apartment/apartment.input';
import { ApartmentUpdate, BuyerUpdate } from '../../libs/dto/apartment/apartment.update';
import { ApartmentStatus } from '../../libs/enums/apartment.enum';
import { Direction, Message } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import { lookupLayout } from '../../libs/config';

@Injectable()
export class ApartmentService {
	constructor(@InjectModel('Apartment') private readonly apartmentModel: Model<Apartment & ApartmentBuyer>) {}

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

	public async updateApartmentByAdmin({ _id, ...update }: ApartmentUpdate): Promise<Apartment> {
		// An apartment that is not sold any more has no buyer
		const isUnsold = update.apartmentStatus && update.apartmentStatus !== ApartmentStatus.SOLD;
		const change = isUnsold ? { ...update, $unset: { buyerName: 1, buyerPhone: 1 } } : update;
		try {
			// runValidators: an explicit null must not erase the price or the status
			await this.apartmentModel.updateOne({ _id }, change, { runValidators: true }).exec();
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.UPDATE_FAILED);
		}
		return await this.getApartment(_id); // throws if there is no such apartment
	}

	public async getBuyersByAdmin(): Promise<ApartmentBuyer[]> {
		return await this.apartmentModel
			.find({ buyerName: { $exists: true } })
			.select('buyerName buyerPhone')
			.exec();
	}

	public async updateBuyerByAdmin({ _id, buyerName, buyerPhone }: BuyerUpdate): Promise<ApartmentBuyer> {
		const result = await this.apartmentModel
			.findOneAndUpdate({ _id, apartmentStatus: ApartmentStatus.SOLD }, { buyerName, buyerPhone }, { new: true })
			.exec();
		if (!result) throw new NotFoundException(Message.NO_DATA_FOUND);
		return result;
	}
}
