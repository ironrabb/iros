import { Schema } from 'mongoose';
import { MemberStatus, MemberType } from '../libs/enums/member.enum';

const MemberSchema = new Schema(
	{
		memberType: {
			type: String,
			enum: MemberType,
			default: MemberType.USER,
			required: true,
		},

		memberStatus: {
			type: String,
			enum: MemberStatus,
			default: MemberStatus.ACTIVE,
			required: true,
		},

		memberNick: {
			type: String,
			required: true,
			unique: true,
		},

		// Missing for the admin of the seed and for members from before this field
		memberPhone: {
			type: String,
			trim: true,
		},

		memberPassword: {
			type: String,
			select: false,
			required: true,
		},

		// Grows with every new password, so older tokens stop working
		tokenVersion: {
			type: Number,
			default: 0,
		},
	},
	{ timestamps: true, collection: 'members' },
);

export default MemberSchema;
