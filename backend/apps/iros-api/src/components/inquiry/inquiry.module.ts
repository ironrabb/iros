import { Module } from '@nestjs/common';
import { InquiryResolver } from './inquiry.resolver';
import { InquiryService } from './inquiry.service';

@Module({
	providers: [InquiryResolver, InquiryService],
})
export class InquiryModule {}
