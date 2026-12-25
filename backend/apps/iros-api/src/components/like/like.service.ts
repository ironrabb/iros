import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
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
}
