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

		// Only for the admin: not in the public type Apartment, see ApartmentBuyer
		buyerName: {
			type: String,
			trim: true,
		},

		buyerPhone: {
			type: String,
			trim: true,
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
