import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export const CUSTOMER_SORTS = [
  'recent',
  'name',
  'spend',
  'outstanding',
] as const;
export type CustomerSort = (typeof CUSTOMER_SORTS)[number];

/** GET /customers?search=&vip=&sort=&page=&limit= (blueprint §5). */
export class CustomerQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  // Query strings arrive as "true"/"false" text.
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  vip?: boolean;

  @IsOptional()
  @IsIn(CUSTOMER_SORTS)
  sort: CustomerSort = 'recent';

  /** Honoured for OWNER only; everyone else is pinned to their own branch. */
  @IsOptional()
  @IsString()
  branchId?: string;
}
