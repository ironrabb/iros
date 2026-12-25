import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthService } from '../auth.service';
import { Message } from '../../../libs/enums/common.enum';

@Injectable()
export class AuthGuard implements CanActivate {
	constructor(protected readonly authService: AuthService) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const { req } = GqlExecutionContext.create(context).getContext();
		const [type, token] = req.headers.authorization?.split(' ') ?? [];
		if (type !== 'Bearer' || !token) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);

		req.authMember = await this.authService.verifyToken(token);
		return true;
	}
}
