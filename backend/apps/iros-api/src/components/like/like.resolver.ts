import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { LikeService } from './like.service';
import { Apartments } from '../../libs/dto/apartment/apartment';
import { OrdinaryInquiry } from '../../libs/dto/common.input';
import { shapeIntoMongoObjectId } from '../../libs/config';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';

@Resolver()
export class LikeResolver {
	constructor(private readonly likeService: LikeService) {}

	@UseGuards(AuthGuard)
	@Mutation(() => Boolean, { description: 'Returns true when the apartment is in favorites after the call' })
	public async likeTargetApartment(
		@Args('apartmentId') input: string,
		@AuthMember('_id') memberId: string,
	): Promise<boolean> {
		console.log('Mutation: likeTargetApartment');
		return await this.likeService.toggleLike(shapeIntoMongoObjectId(memberId), shapeIntoMongoObjectId(input));
	}

	@UseGuards(AuthGuard)
	@Query(() => Apartments)
	public async getFavorites(
		@Args('input') input: OrdinaryInquiry,
		@AuthMember('_id') memberId: string,
	): Promise<Apartments> {
		console.log('Query: getFavorites');
		return await this.likeService.getFavorites(shapeIntoMongoObjectId(memberId), input);
	}
}
