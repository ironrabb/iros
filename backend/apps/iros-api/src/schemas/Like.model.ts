import { Schema } from 'mongoose';

const LikeSchema = new Schema(
	{
		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},

		apartmentId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Apartment',
		},
	},
	{ timestamps: true, collection: 'likes' },
);

LikeSchema.index({ memberId: 1, apartmentId: 1 }, { unique: true });

export default LikeSchema;
