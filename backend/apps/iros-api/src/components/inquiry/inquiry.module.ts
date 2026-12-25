import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InquiryResolver } from './inquiry.resolver';
import { InquiryService } from './inquiry.service';
import InquirySchema from '../../schemas/Inquiry.model';
import { ApartmentModule } from '../apartment/apartment.module';

@Module({
	imports: [MongooseModule.forFeature([{ name: 'Inquiry', schema: InquirySchema }]), ApartmentModule],
	providers: [InquiryResolver, InquiryService],
})
export class InquiryModule {}
