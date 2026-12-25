import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ApartmentResolver } from './apartment.resolver';
import { ApartmentService } from './apartment.service';
import ApartmentSchema from '../../schemas/Apartment.model';
import { AuthModule } from '../auth/auth.module';

@Module({
	imports: [MongooseModule.forFeature([{ name: 'Apartment', schema: ApartmentSchema }]), AuthModule],
	providers: [ApartmentResolver, ApartmentService],
	exports: [ApartmentService],
})
export class ApartmentModule {}
