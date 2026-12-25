import { Schema } from 'mongoose';
import { RoomType } from '../libs/enums/layout.enum';

const LayoutRoomSchema = new Schema(
	{
		roomType: { type: String, enum: RoomType, required: true },
		x: { type: Number, required: true },
		z: { type: Number, required: true },
		width: { type: Number, required: true },
		depth: { type: Number, required: true },
	},
	{ _id: false },
);

const LayoutSchema = new Schema(
	{
		layoutName: {
			type: String,
			required: true,
			unique: true,
		},

		layoutWidth: {
			type: Number,
			required: true,
		},

		layoutDepth: {
			type: Number,
			required: true,
		},

		layoutSquare: {
			type: Number,
			required: true,
		},

		layoutBedrooms: {
			type: Number,
			required: true,
		},

		layoutX: {
			type: Number,
			required: true,
		},

		layoutZ: {
			type: Number,
			required: true,
		},

		layoutTurned: {
			type: Boolean,
			required: true,
		},

		layoutRooms: {
			type: [LayoutRoomSchema],
			required: true,
		},
	},
	{ timestamps: true, collection: 'layouts' },
);

export default LayoutSchema;
