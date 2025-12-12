import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ValuationsController } from './valuations.controller';
import { ValuationsService } from './valuations.service';
import { Valuation } from '../../entities/valuation.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { VinLookupService } from '../../services/vin-lookup.service';

/**
 * Valuations Module
 * Encapsulates vehicle valuation functionality
 */
@Module({
  imports: [TypeOrmModule.forFeature([Valuation, Vehicle])],
  controllers: [ValuationsController],
  providers: [ValuationsService, VinLookupService],
  exports: [ValuationsService],
})
export class ValuationsModule {}

