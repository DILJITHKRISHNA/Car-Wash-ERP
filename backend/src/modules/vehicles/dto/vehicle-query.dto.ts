import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { VehicleType } from '../../../generated/prisma/enums';

/**
 * GET /vehicles?search=&type=&page=&limit= — not in blueprint §5's route
 * list, but the Vehicles screen (§6.5) is a searchable, filterable list.
 */
export class VehicleQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(VehicleType)
  type?: VehicleType;

  /** Honoured for OWNER only; everyone else is pinned to their own branch. */
  @IsOptional()
  @IsString()
  branchId?: string;
}
