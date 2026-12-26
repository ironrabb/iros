import { Schema } from 'mongoose';
import { InquiryStatus } from '../libs/enums/inquiry.enum';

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

		inquiryStatus: {
			type: String,
			enum: InquiryStatus,
			default: InquiryStatus.NEW,
		},

		apartmentId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Apartment',
		},

		// Guests leave inquiries too
		memberId: {
			type: Schema.Types.ObjectId,
			ref: 'Member',
		},
	},
	{ timestamps: true, collection: 'inquiries' },
);

export default InquirySchema;
