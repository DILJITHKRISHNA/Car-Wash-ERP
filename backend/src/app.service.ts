import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'car-wash-erp-api',
      time: new Date().toISOString(),
    };
  }
}
