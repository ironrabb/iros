import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Member } from '../../../libs/dto/member/member';

/** Works only together with a guard of this module, undefined for a guest of OptionalAuthGuard **/
export const AuthMember = createParamDecorator((field: keyof Member, context: ExecutionContext) => {
	const { authMember } = GqlExecutionContext.create(context).getContext().req;
	return field ? authMember?.[field] : authMember;
});
