import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LikeResolver } from './like.resolver';
import { LikeService } from './like.service';
import LikeSchema from '../../schemas/Like.model';
import { ApartmentModule } from '../apartment/apartment.module';
import { AuthModule } from '../auth/auth.module';

@Module({
	imports: [MongooseModule.forFeature([{ name: 'Like', schema: LikeSchema }]), ApartmentModule, AuthModule],
	providers: [LikeResolver, LikeService],
	exports: [LikeService],
})
export class LikeModule {}
