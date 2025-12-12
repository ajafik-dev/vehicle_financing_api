import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoanApplicationsController } from './loan-applications.controller';
import { LoanApplicationsService } from './loan-applications.service';
import { LoanApplication } from '../../entities/loan-application.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { LoanEligibilityService } from '../../services/loan-eligibility.service';

/**
 * Loan Applications Module
 * Encapsulates loan application functionality
 */
@Module({
  imports: [TypeOrmModule.forFeature([LoanApplication, Vehicle])],
  controllers: [LoanApplicationsController],
  providers: [LoanApplicationsService, LoanEligibilityService],
  exports: [LoanApplicationsService],
})
export class LoanApplicationsModule {}

