import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { LikeService } from './like.service';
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
}
