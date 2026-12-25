import { HttpException, HttpStatus, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { minutes, ThrottlerModule } from '@nestjs/throttler';
import { ApolloDriver } from '@nestjs/apollo';
import { unwrapResolverError } from '@apollo/server/errors';
import { ComponentsModule } from './components/components.module';
import { DatabaseModule } from './database/database.module';
import { Message } from './libs/enums/common.enum';
import { T } from './libs/types/common';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		GraphQLModule.forRoot({
			driver: ApolloDriver,
			playground: process.env.NODE_ENV !== 'production',
			introspection: process.env.NODE_ENV !== 'production',
			hideSchemaDetailsFromClientErrors: process.env.NODE_ENV === 'production',
			parseOptions: { maxTokens: 1000 }, // stops one request from carrying hundreds of queries
			autoSchemaFile: true,
			context: ({ req, res }) => ({ req, res }),
			formatError: (error: T, rawError: unknown) => {
				const graphQLFormattedError = {
					code: error?.extensions?.code,
					message: error?.extensions?.originalError?.message || error?.message,
				};
				if (graphQLFormattedError.code === 'INTERNAL_SERVER_ERROR') {
					const originalError = unwrapResolverError(rawError);
					if (originalError instanceof HttpException) {
						graphQLFormattedError.code = HttpStatus[originalError.getStatus()]; // e.g. NOT_FOUND
					} else {
						console.error(originalError);
						if (process.env.NODE_ENV === 'production') graphQLFormattedError.message = Message.SOMETHING_WENT_WRONG;
					}
				}
				console.log('GRAPHQL GLOBAL ERR:', graphQLFormattedError);
				return graphQLFormattedError;
			},
		}),
		ThrottlerModule.forRoot([{ ttl: minutes(1), limit: process.env.NODE_ENV === 'production' ? 10 : 100 }]),
		ComponentsModule,
		DatabaseModule,
	],
})
export class AppModule {}
