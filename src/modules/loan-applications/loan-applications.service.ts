import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  LoanApplication,
  LoanApplicationStatus,
} from '../../entities/loan-application.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { CreateLoanApplicationDto } from '../../dto/create-loan-application.dto';
import { UpdateLoanStatusDto } from '../../dto/update-loan-status.dto';
import { LoanEligibilityService } from '../../services/loan-eligibility.service';

/**
 * Loan Applications Service
 * Handles loan application business logic
 */
@Injectable()
export class LoanApplicationsService {
  private readonly logger = new Logger(LoanApplicationsService.name);

  constructor(
    @InjectRepository(LoanApplication)
    private readonly loanApplicationRepository: Repository<LoanApplication>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    private readonly loanEligibilityService: LoanEligibilityService,
  ) {}

  /**
   * Create a new loan application
   * @param createLoanApplicationDto - Loan application data
   * @returns Created loan application
   */
  async create(
    createLoanApplicationDto: CreateLoanApplicationDto,
  ): Promise<LoanApplication> {
    this.logger.log(
      `Creating loan application for vehicle: ${createLoanApplicationDto.vehicleId}`,
    );

    // Verify vehicle exists
    const vehicle = await this.vehicleRepository.findOne({
      where: { id: createLoanApplicationDto.vehicleId },
    });

    if (!vehicle) {
      throw new NotFoundException(
        `Vehicle with ID ${createLoanApplicationDto.vehicleId} not found`,
      );
    }

    // Perform eligibility check
    const eligibilityResult = this.loanEligibilityService.checkEligibility({
      dateOfBirth: new Date(createLoanApplicationDto.dateOfBirth),
      monthlyIncome: createLoanApplicationDto.monthlyIncome,
      creditScore: createLoanApplicationDto.creditScore,
      employmentStatus: createLoanApplicationDto.employmentStatus,
      hasExistingLoans: createLoanApplicationDto.hasExistingLoans || false,
      existingLoanAmount: createLoanApplicationDto.existingLoanAmount || 0,
      requestedAmount: createLoanApplicationDto.requestedAmount,
      loanTenureMonths: createLoanApplicationDto.loanTenureMonths,
    });

    // Create loan application
    const loanApplication = this.loanApplicationRepository.create({
      ...createLoanApplicationDto,
      dateOfBirth: new Date(createLoanApplicationDto.dateOfBirth),
      isEligible: eligibilityResult.isEligible,
      eligibilityDetails: {
        score: eligibilityResult.score,
        reasons: eligibilityResult.reasons,
        maxLoanAmount: eligibilityResult.maxLoanAmount,
        recommendedInterestRate: eligibilityResult.recommendedInterestRate,
        checks: eligibilityResult.details,
      },
      interestRate: eligibilityResult.recommendedInterestRate,
      status: eligibilityResult.isEligible
        ? LoanApplicationStatus.PENDING
        : LoanApplicationStatus.REJECTED,
      rejectionReason: eligibilityResult.isEligible
        ? undefined
        : eligibilityResult.reasons.join('; '),
    });

    const savedApplication = await this.loanApplicationRepository.save(loanApplication);

    this.logger.log(
      `Loan application created with ID: ${savedApplication.id}, Eligible: ${eligibilityResult.isEligible}`,
    );

    return savedApplication;
  }

  /**
   * Get all loan applications
   * @returns Array of loan applications
   */
  async findAll(): Promise<LoanApplication[]> {
    this.logger.log('Fetching all loan applications');
    return await this.loanApplicationRepository.find({
      relations: ['vehicle', 'offers'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get loan application by ID
   * @param id - Loan application ID
   * @returns Loan application
   */
  async findOne(id: string): Promise<LoanApplication> {
    this.logger.log(`Fetching loan application with ID: ${id}`);

    const loanApplication = await this.loanApplicationRepository.findOne({
      where: { id },
      relations: ['vehicle', 'offers'],
    });

    if (!loanApplication) {
      throw new NotFoundException(`Loan application with ID ${id} not found`);
    }

    return loanApplication;
  }

  /**
   * Update loan application status
   * @param id - Loan application ID
   * @param updateLoanStatusDto - Status update data
   * @returns Updated loan application
   */
  async updateStatus(
    id: string,
    updateLoanStatusDto: UpdateLoanStatusDto,
  ): Promise<LoanApplication> {
    this.logger.log(`Updating status for loan application: ${id}`);

    const loanApplication = await this.findOne(id);

    // Validate status transition
    this.validateStatusTransition(
      loanApplication.status,
      updateLoanStatusDto.status,
    );

    // If rejecting, ensure rejection reason is provided
    if (
      updateLoanStatusDto.status === LoanApplicationStatus.REJECTED &&
      !updateLoanStatusDto.rejectionReason
    ) {
      throw new BadRequestException(
        'Rejection reason is required when rejecting an application',
      );
    }

    loanApplication.status = updateLoanStatusDto.status;
    if (updateLoanStatusDto.rejectionReason) {
      loanApplication.rejectionReason = updateLoanStatusDto.rejectionReason;
    }

    return await this.loanApplicationRepository.save(loanApplication);
  }

  /**
   * Get loan applications by vehicle
   * @param vehicleId - Vehicle ID
   * @returns Array of loan applications
   */
  async findByVehicle(vehicleId: string): Promise<LoanApplication[]> {
    this.logger.log(`Fetching loan applications for vehicle: ${vehicleId}`);

    return await this.loanApplicationRepository.find({
      where: { vehicleId },
      relations: ['offers'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Validate status transition
   */
  private validateStatusTransition(
    currentStatus: LoanApplicationStatus,
    newStatus: LoanApplicationStatus,
  ): void {
    const validTransitions: Record<LoanApplicationStatus, LoanApplicationStatus[]> = {
      [LoanApplicationStatus.PENDING]: [
        LoanApplicationStatus.UNDER_REVIEW,
        LoanApplicationStatus.REJECTED,
        LoanApplicationStatus.CANCELLED,
      ],
      [LoanApplicationStatus.UNDER_REVIEW]: [
        LoanApplicationStatus.APPROVED,
        LoanApplicationStatus.REJECTED,
        LoanApplicationStatus.CANCELLED,
      ],
      [LoanApplicationStatus.APPROVED]: [
        LoanApplicationStatus.DISBURSED,
        LoanApplicationStatus.CANCELLED,
      ],
      [LoanApplicationStatus.REJECTED]: [],
      [LoanApplicationStatus.DISBURSED]: [],
      [LoanApplicationStatus.CANCELLED]: [],
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }
}

