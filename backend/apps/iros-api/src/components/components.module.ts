import { Module } from '@nestjs/common';
import { ApartmentModule } from './apartment/apartment.module';
import { InquiryModule } from './inquiry/inquiry.module';
import { LikeModule } from './like/like.module';
import { MemberModule } from './member/member.module';

@Module({
	imports: [ApartmentModule, InquiryModule, LikeModule, MemberModule],
})
export class ComponentsModule {}
