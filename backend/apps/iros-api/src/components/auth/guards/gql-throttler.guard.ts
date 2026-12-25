import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Message } from '../../../libs/enums/common.enum';

// shortcut: counts per IP in memory, set Express "trust proxy" when deployed behind a proxy
@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
	protected errorMessage = Message.TOO_MANY_REQUESTS;

	protected getRequestResponse(context: ExecutionContext) {
		const { req, res } = GqlExecutionContext.create(context).getContext();
		return { req, res };
	}
}
