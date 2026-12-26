import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from './auth.guard';

/** Lets guests through, a missing or expired token means a guest **/
@Injectable()
export class OptionalAuthGuard extends AuthGuard {
	async canActivate(context: ExecutionContext): Promise<boolean> {
		try {
			return await super.canActivate(context);
		} catch (err: any) {
			if (err instanceof UnauthorizedException) return true;
			throw err;
		}
	}
}
