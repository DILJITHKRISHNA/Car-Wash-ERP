import { PartialType } from '@nestjs/mapped-types';
import { CreateVehicleDto } from './create-vehicle.dto';

// Ownership transfer (changing customerId) is deliberately not editable here.
export class UpdateVehicleDto extends PartialType(CreateVehicleDto) {}
