import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InquiryResolver } from './inquiry.resolver';
import { InquiryService } from './inquiry.service';
import InquirySchema from '../../schemas/Inquiry.model';

@Module({
	imports: [MongooseModule.forFeature([{ name: 'Inquiry', schema: InquirySchema }])],
	providers: [InquiryResolver, InquiryService],
})
export class InquiryModule {}
