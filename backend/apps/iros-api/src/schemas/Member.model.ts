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

		memberPassword: {
			type: String,
			select: false,
			required: true,
		},
	},
	{ timestamps: true, collection: 'members' },
);

export default MemberSchema;
