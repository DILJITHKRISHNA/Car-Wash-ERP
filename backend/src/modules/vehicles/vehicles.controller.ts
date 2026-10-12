import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleQueryDto } from './dto/vehicle-query.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CRM_WRITE_ROLES } from '../../common/constants/role-groups';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.interface';

/**
 * No controller-level prefix: blueprint §5 puts creation under
 * /customers/:customerId/vehicles but reads/edits under /vehicles, so each
 * route spells out its full path.
 */
@Controller()
export class VehiclesController {
  constructor(private readonly vehicles: VehiclesService) {}

  @Get('vehicles')
  list(
    @Query() query: VehicleQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.vehicles.list(user, query);
  }

  @Get('vehicles/:id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.vehicles.findOne(user, id);
  }

  @Post('customers/:customerId/vehicles')
  @Roles(...CRM_WRITE_ROLES)
  create(
    @Param('customerId') customerId: string,
    @Body() dto: CreateVehicleDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.vehicles.create(user, customerId, dto);
  }

  @Patch('vehicles/:id')
  @Roles(...CRM_WRITE_ROLES)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateVehicleDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.vehicles.update(user, id, dto);
  }
}
