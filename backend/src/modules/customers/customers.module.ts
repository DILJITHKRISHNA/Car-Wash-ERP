import { Module, forwardRef } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';
import { VehiclesModule } from '../vehicles/vehicles.module';

// Customers ⇄ Vehicles depend on each other (a profile lists vehicles; adding
// a vehicle checks the customer), hence forwardRef on both sides.
@Module({
  imports: [forwardRef(() => VehiclesModule)],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}
