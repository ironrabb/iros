import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

// This computer and phones in the same Wi-Fi network, only for development
const DEV_ORIGIN = /^http:\/\/(localhost|192\.168\.\d+\.\d+):3000$/;

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	const isProduction = process.env.NODE_ENV === 'production';
	const origin = process.env.CORS_ORIGIN;
	if (isProduction && !origin) throw new Error('CORS_ORIGIN is not set');

	// The GraphQL playground loads scripts from a CDN, which the default policy blocks
	app.use(helmet({ contentSecurityPolicy: isProduction }));
	app.useGlobalPipes(new ValidationPipe());
	app.enableCors({ origin: origin || DEV_ORIGIN });
	await app.listen(process.env.PORT_API ?? 3000);
}
bootstrap();
