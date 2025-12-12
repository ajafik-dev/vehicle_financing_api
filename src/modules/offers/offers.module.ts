import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffersController } from './offers.controller';
import { OffersService } from './offers.service';
import { Offer } from '../../entities/offer.entity';
import { LoanApplication } from '../../entities/loan-application.entity';

/**
 * Offers Module
 * Encapsulates loan offer functionality
 */
@Module({
  imports: [TypeOrmModule.forFeature([Offer, LoanApplication])],
  controllers: [OffersController],
  providers: [OffersService],
  exports: [OffersService],
})
export class OffersModule {}

