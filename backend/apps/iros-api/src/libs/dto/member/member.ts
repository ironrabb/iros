import { Field, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { TotalCounter } from '../apartment/apartment';
import { MemberStatus, MemberType } from '../../enums/member.enum';

@ObjectType()
export class Member {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => MemberType)
	memberType: MemberType;

	@Field(() => MemberStatus)
	memberStatus: MemberStatus;

	@Field(() => String)
	memberNick: string;

	@Field(() => String, { nullable: true })
	memberPhone?: string;

	memberPassword?: string;

	tokenVersion?: number;

	@Field(() => String, { nullable: true })
	accessToken?: string;

	@Field(() => Date)
	createdAt: Date;
}

@ObjectType()
export class Members {
	@Field(() => [Member])
	list: Member[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
