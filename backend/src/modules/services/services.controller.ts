import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServiceQueryDto } from './dto/service-query.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PRICING_ROLES } from '../../common/constants/role-groups';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.interface';

/**
 * Anyone signed in can read the catalog (reception needs it for New Wash);
 * changing it changes what customers are charged, so writes are limited to
 * Owner / Admin / Manager. Branch scoping is enforced in the service.
 */
@Controller('services')
export class ServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  list(
    @Query() query: ServiceQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.services.list(user, query);
  }

  @Post()
  @Roles(...PRICING_ROLES)
  create(
    @Body() dto: CreateServiceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.services.create(user, dto);
  }

  @Patch(':id')
  @Roles(...PRICING_ROLES)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateServiceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.services.update(user, id, dto);
  }

  /** Soft delete — sets active=false (blueprint §5). */
  @Delete(':id')
  @Roles(...PRICING_ROLES)
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.services.deactivate(user, id);
  }
}
