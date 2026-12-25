import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ApartmentResolver } from './apartment.resolver';
import { ApartmentService } from './apartment.service';
import ApartmentSchema from '../../schemas/Apartment.model';

@Module({
	imports: [MongooseModule.forFeature([{ name: 'Apartment', schema: ApartmentSchema }])],
	providers: [ApartmentResolver, ApartmentService],
	exports: [ApartmentService],
})
export class ApartmentModule {}
