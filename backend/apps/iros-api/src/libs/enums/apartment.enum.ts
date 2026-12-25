import { registerEnumType } from '@nestjs/graphql';

export enum ApartmentStatus {
	AVAILABLE = 'AVAILABLE',
	RESERVED = 'RESERVED',
	SOLD = 'SOLD',
}
registerEnumType(ApartmentStatus, {
	name: 'ApartmentStatus',
});
