import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { minutes, ThrottlerModule } from '@nestjs/throttler';
import { ApolloDriver } from '@nestjs/apollo';
import { ComponentsModule } from './components/components.module';
import { DatabaseModule } from './database/database.module';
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
			formatError: (error: T) => {
				const graphQLFormattedError = {
					code: error?.extensions?.code,
					message: error?.extensions?.originalError?.message || error?.message,
				};
				console.log('GRAPHQL GLOBAL ERR:', graphQLFormattedError);
				return graphQLFormattedError;
			},
		}),
		ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 10 }]),
		ComponentsModule,
		DatabaseModule,
	],
})
export class AppModule {}
