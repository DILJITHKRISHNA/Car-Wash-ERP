import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateServiceDto } from './create-service.dto';

export class UpdateServiceDto extends PartialType(CreateServiceDto) {
  /** Lets a deactivated service be switched back on (DELETE switches it off). */
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
