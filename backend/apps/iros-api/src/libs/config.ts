import { BadRequestException } from '@nestjs/common';
import { isValidObjectId, Types } from 'mongoose';
import { Message } from './enums/common.enum';

export const availableApartmentSorts = ['apartmentNumber', 'apartmentPrice', 'createdAt'];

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
