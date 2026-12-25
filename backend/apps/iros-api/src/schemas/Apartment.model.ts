import { Schema } from 'mongoose';
import { ApartmentStatus } from '../libs/enums/apartment.enum';

const ApartmentSchema = new Schema(
	{
		apartmentNumber: {
			type: Number,
			required: true,
			unique: true,
		},

		apartmentFloor: {
			type: Number,
			required: true,
		},

		apartmentPrice: {
			type: Number,
			required: true,
		},

		apartmentStatus: {
			type: String,
			enum: ApartmentStatus,
			default: ApartmentStatus.AVAILABLE,
			required: true,
		},

		layoutId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Layout',
		},
	},
	{ timestamps: true, collection: 'apartments' },
);

export default ApartmentSchema;
