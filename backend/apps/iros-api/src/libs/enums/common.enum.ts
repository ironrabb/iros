import { registerEnumType } from '@nestjs/graphql';

export enum Message {
	NO_DATA_FOUND = 'No data found!',
	BAD_REQUEST = 'Bad Request',
	CREATE_FAILED = 'Create failed!',
}

export enum Direction {
	ASC = 1,
	DESC = -1,
}
registerEnumType(Direction, {
	name: 'Direction',
});
