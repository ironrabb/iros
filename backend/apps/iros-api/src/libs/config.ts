import { BadRequestException } from '@nestjs/common';
import { isValidObjectId, Types } from 'mongoose';
import { Message } from './enums/common.enum';
import { T } from './types/common';

export const availableApartmentSorts = ['apartmentNumber', 'apartmentPrice', 'createdAt'];

export const availableMemberSorts = ['createdAt', 'memberNick'];

export const phonePattern = /^\+?\d[\d ()-]{6,19}$/;

export const lookupLayout = {
	$lookup: {
		from: 'layouts',
		localField: 'layoutId',
		foreignField: '_id',
		as: 'layoutData',
	},
};

export const lookupApartment = {
	$lookup: {
		from: 'apartments',
		localField: 'apartmentId',
		foreignField: '_id',
		as: 'apartmentData',
	},
};

export const shapeIntoMongoObjectId = (target: any) => {
	if (!isValidObjectId(target)) throw new BadRequestException(Message.BAD_REQUEST);
	return typeof target === 'string' ? new Types.ObjectId(target) : target;
};

/** Filter for a part of a name or of a phone number **/
export const searchMatch = (text: string | undefined, nameField: string, phoneField: string): T => {
	if (!text) return {};
	const match: T[] = [{ [nameField]: new RegExp(text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&'), 'i') }];
	// Phones are saved the way people typed them: 01012345678 also finds 010-1234-5678
	const digits = /^[\d ()+-]+$/.test(text) && text.replace(/\D/g, '');
	if (digits) match.push({ [phoneField]: new RegExp(digits.split('').join('\\D*')) });
	return { $or: match };
};
