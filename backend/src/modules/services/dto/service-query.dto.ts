import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { ServiceCategory } from '../../../generated/prisma/enums';

/** GET /services?search=&category=&active= — the catalog is small, so no paging. */
export class ServiceQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(ServiceCategory)
  category?: ServiceCategory;

  // Three states: omitted = everything, true = only active, false = only
  // inactive. New Wash asks for active=true; Settings asks for all.
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  active?: boolean;

  /** Honoured for OWNER only; everyone else is pinned to their own branch. */
  @IsOptional()
  @IsString()
  branchId?: string;
}
