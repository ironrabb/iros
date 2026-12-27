import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { lookupApartment, lookupLayout } from '../../libs/config';
import { Apartments } from '../../libs/dto/apartment/apartment';
import { OrdinaryInquiry } from '../../libs/dto/common.input';
import { Direction } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import { ApartmentService } from '../apartment/apartment.service';

@Injectable()
export class LikeService {
	constructor(
		@InjectModel('Like') private readonly likeModel: Model<T>,
		private readonly apartmentService: ApartmentService,
	) {}

	public async toggleLike(memberId: ObjectId, apartmentId: ObjectId): Promise<boolean> {
		const removed = await this.likeModel.findOneAndDelete({ memberId, apartmentId }).exec();
		if (removed) return false;

		await this.apartmentService.getApartment(apartmentId); // throws if there is no such apartment
		// Upsert instead of create, so a double click does not fail on the unique index
		await this.likeModel.updateOne({ memberId, apartmentId }, {}, { upsert: true }).exec();
		return true;
	}

	public async getFavorites(memberId: ObjectId, input: OrdinaryInquiry): Promise<Apartments> {
		const result = await this.likeModel
			.aggregate([
				{ $match: { memberId } },
				{ $sort: { createdAt: Direction.DESC, _id: Direction.DESC } },
				lookupApartment,
				{ $unwind: '$apartmentData' },
				{ $replaceRoot: { newRoot: '$apartmentData' } },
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

	public async deleteByMember(memberId: ObjectId): Promise<void> {
		await this.likeModel.deleteMany({ memberId }).exec();
	}
}
