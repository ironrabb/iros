import { registerEnumType } from '@nestjs/graphql';

export enum InquiryStatus {
	NEW = 'NEW',
	PROCESSED = 'PROCESSED',
}
registerEnumType(InquiryStatus, {
	name: 'InquiryStatus',
});
