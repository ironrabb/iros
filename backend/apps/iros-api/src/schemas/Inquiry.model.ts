import { Schema } from 'mongoose';

const InquirySchema = new Schema(
	{
		inquiryName: {
			type: String,
			required: true,
			trim: true,
		},

		inquiryPhone: {
			type: String,
			required: true,
			trim: true,
		},

		inquiryMessage: {
			type: String,
			trim: true,
		},

		apartmentId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Apartment',
		},
	},
	{ timestamps: true, collection: 'inquiries' },
);

export default InquirySchema;
