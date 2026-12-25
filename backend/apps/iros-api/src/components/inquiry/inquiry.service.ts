import { Injectable } from '@nestjs/common';

@Injectable()
export class InquiryService {
	public async createInquiry(): Promise<string> {
		return 'createInquiry executed!';
	}

	public async getAllInquiriesByAdmin(): Promise<string> {
		return 'getAllInquiriesByAdmin executed!';
	}
}
