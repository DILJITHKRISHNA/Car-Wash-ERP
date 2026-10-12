import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { VehicleType } from '../../../generated/prisma/enums';
import {
  normalizeRegNumber,
  trimString,
} from '../../../common/utils/normalize';

/** Body of POST /customers/:customerId/vehicles — the owner comes from the URL. */
export class CreateVehicleDto {
  @Transform(({ value }) => normalizeRegNumber(value))
  @IsString()
  @MinLength(4)
  @MaxLength(20)
  regNumber!: string;

  @IsEnum(VehicleType)
  vehicleType!: VehicleType;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  brand!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  model!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  color!: string;

  @Transform(({ value }) => trimString(value))
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
