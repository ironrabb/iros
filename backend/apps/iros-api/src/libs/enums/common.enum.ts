import { registerEnumType } from '@nestjs/graphql';

export enum Message {
	SOMETHING_WENT_WRONG = 'Something went wrong!',
	NO_DATA_FOUND = 'No data found!',
	BAD_REQUEST = 'Bad Request',
	CREATE_FAILED = 'Create failed!',
	UPDATE_FAILED = 'Update failed!',
	USED_MEMBER_NICK = 'Already used member nick!',
	BLOCKED_USER = 'You have been blocked!',
	WRONG_NICK_OR_PASSWORD = 'Wrong nick or password!',
	WRONG_PASSWORD = 'Wrong password!',
	TOO_MANY_REQUESTS = 'Too many requests, please try again later!',
	NOT_ALLOWED_REQUEST = 'Not Allowed Request!',
	NOT_AUTHENTICATED = 'You are not authenticated, please login first!',
	ONLY_SPECIFIC_ROLES_ALLOWED = 'Allowed only for members with specific roles!',
}

export enum Direction {
	ASC = 1,
	DESC = -1,
}
registerEnumType(Direction, {
	name: 'Direction',
});
