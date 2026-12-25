import { Module } from '@nestjs/common';
import { ApartmentModule } from './apartment/apartment.module';
import { InquiryModule } from './inquiry/inquiry.module';

@Module({
	imports: [ApartmentModule, InquiryModule],
})
export class ComponentsModule {}
