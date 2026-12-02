import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ServiceCategory } from '../../../generated/prisma/enums';
import { trimString } from '../../../common/utils/normalize';

export class CreateServiceDto {
  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @IsEnum(ServiceCategory)
  category!: ServiceCategory;

  /** Rupees, up to 2 decimal places. Free add-ons (0) are allowed. */
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1_000_000)
  price!: number;

  @IsInt()
  @Min(1)
  @Max(1440) // a full day, in minutes
  estimatedMinutes!: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  requiredStaff?: number;
}
