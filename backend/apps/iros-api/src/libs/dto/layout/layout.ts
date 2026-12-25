import { Field, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { RoomType } from '../../enums/layout.enum';

/** Rectangle in metres; x and z are the corner nearest the layout origin **/
@ObjectType()
export class LayoutRoom {
	@Field(() => RoomType)
	roomType: RoomType;

	@Field(() => Number)
	x: number;

	@Field(() => Number)
	z: number;

	@Field(() => Number)
	width: number;

	@Field(() => Number)
	depth: number;
}

@ObjectType()
export class Layout {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => String)
	layoutName: string;

	@Field(() => Number)
	layoutWidth: number;

	@Field(() => Number)
	layoutDepth: number;

	@Field(() => Number)
	layoutSquare: number;

	@Field(() => Int)
	layoutBedrooms: number;

	/** Place on the floor in metres from the middle of the building; turned layouts have x and z reversed **/
	@Field(() => Number)
	layoutX: number;

	@Field(() => Number)
	layoutZ: number;

	@Field(() => Boolean)
	layoutTurned: boolean;

	@Field(() => [LayoutRoom])
	layoutRooms: LayoutRoom[];
}
