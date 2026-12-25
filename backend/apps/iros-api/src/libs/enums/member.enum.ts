import { registerEnumType } from '@nestjs/graphql';

export enum MemberType {
	USER = 'USER',
	ADMIN = 'ADMIN',
}
registerEnumType(MemberType, {
	name: 'MemberType',
});
