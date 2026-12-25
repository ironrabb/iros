import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthService } from '../auth.service';
import { Message } from '../../../libs/enums/common.enum';
import { MemberType } from '../../../libs/enums/member.enum';

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly authService: AuthService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const roles = this.reflector.get<MemberType[]>('roles', context.getHandler()) ?? [];
		const { req } = GqlExecutionContext.create(context).getContext();
		const [type, token] = req.headers.authorization?.split(' ') ?? [];
		if (type !== 'Bearer' || !token) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);

		const member = await this.authService.verifyToken(token);
		if (!roles.includes(member.memberType)) throw new ForbiddenException(Message.ONLY_SPECIFIC_ROLES_ALLOWED);
		return true;
	}
}
