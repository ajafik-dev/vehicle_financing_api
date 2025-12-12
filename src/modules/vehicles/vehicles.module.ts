import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';
import { Vehicle } from '../../entities/vehicle.entity';
import { VinLookupService } from '../../services/vin-lookup.service';

/**
 * Vehicles Module
 * Encapsulates vehicle-related functionality
 */
@Module({
  imports: [TypeOrmModule.forFeature([Vehicle])],
  controllers: [VehiclesController],
  providers: [VehiclesService, VinLookupService],
  exports: [VehiclesService],
})
export class VehiclesModule {}

