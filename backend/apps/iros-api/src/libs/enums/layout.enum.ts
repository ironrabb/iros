import { registerEnumType } from '@nestjs/graphql';

export enum RoomType {
	LIVING_ROOM = 'LIVING_ROOM',
	BEDROOM = 'BEDROOM',
	KITCHEN = 'KITCHEN',
	BATHROOM = 'BATHROOM',
	HALL = 'HALL',
}
registerEnumType(RoomType, {
	name: 'RoomType',
});
