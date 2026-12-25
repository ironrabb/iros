import { ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthGuard } from './auth.guard';
import { AuthService } from '../auth.service';
import { Message } from '../../../libs/enums/common.enum';
import { MemberType } from '../../../libs/enums/member.enum';

@Injectable()
export class RolesGuard extends AuthGuard {
	constructor(
		private readonly reflector: Reflector,
		authService: AuthService,
	) {
		super(authService);
	}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		await super.canActivate(context);
		const roles = this.reflector.get<MemberType[]>('roles', context.getHandler()) ?? [];
		const { req } = GqlExecutionContext.create(context).getContext();
		if (!roles.includes(req.authMember.memberType)) throw new ForbiddenException(Message.ONLY_SPECIFIC_ROLES_ALLOWED);
		return true;
	}
}
