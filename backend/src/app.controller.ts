import { Controller, Get } from '@nestjs/common';
import { Public } from './common/decorators/public.decorator';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // §13 — "uptime checks on the API health endpoint".
  @Public()
  @Get('health')
  getHealth() {
    return this.appService.getHealth();
  }
}
