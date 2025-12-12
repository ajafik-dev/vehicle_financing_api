import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Offer, OfferStatus } from '../../entities/offer.entity';
import {
  LoanApplication,
  LoanApplicationStatus,
} from '../../entities/loan-application.entity';
import { CreateOfferDto } from '../../dto/create-offer.dto';

/**
 * Offers Service
 * Handles loan offer business logic
 */
@Injectable()
export class OffersService {
  private readonly logger = new Logger(OffersService.name);

  constructor(
    @InjectRepository(Offer)
    private readonly offerRepository: Repository<Offer>,
    @InjectRepository(LoanApplication)
    private readonly loanApplicationRepository: Repository<LoanApplication>,
  ) {}

  /**
   * Create a new loan offer
   * @param createOfferDto - Offer data
   * @returns Created offer
   */
  async create(createOfferDto: CreateOfferDto): Promise<Offer> {
    this.logger.log(
      `Creating offer for loan application: ${createOfferDto.loanApplicationId}`,
    );

    // Verify loan application exists and is approved
    const loanApplication = await this.loanApplicationRepository.findOne({
      where: { id: createOfferDto.loanApplicationId },
    });

    if (!loanApplication) {
      throw new NotFoundException(
        `Loan application with ID ${createOfferDto.loanApplicationId} not found`,
      );
    }

    if (loanApplication.status !== LoanApplicationStatus.APPROVED) {
      throw new BadRequestException(
        'Can only create offers for approved loan applications',
      );
    }

    // Validate offer amount doesn't exceed requested amount
    if (createOfferDto.approvedAmount > loanApplication.requestedAmount) {
      throw new BadRequestException(
        'Approved amount cannot exceed requested amount',
      );
    }

    // Create offer
    const offer = this.offerRepository.create({
      ...createOfferDto,
      validUntil: new Date(createOfferDto.validUntil),
    });

    return await this.offerRepository.save(offer);
  }

  /**
   * Get all offers
   * @returns Array of offers
   */
  async findAll(): Promise<Offer[]> {
    this.logger.log('Fetching all offers');
    return await this.offerRepository.find({
      relations: ['loanApplication'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get offer by ID
   * @param id - Offer ID
   * @returns Offer
   */
  async findOne(id: string): Promise<Offer> {
    this.logger.log(`Fetching offer with ID: ${id}`);

    const offer = await this.offerRepository.findOne({
      where: { id },
      relations: ['loanApplication', 'loanApplication.vehicle'],
    });

    if (!offer) {
      throw new NotFoundException(`Offer with ID ${id} not found`);
    }

    return offer;
  }

  /**
   * Get offers by loan application
   * @param loanApplicationId - Loan application ID
   * @returns Array of offers
   */
  async findByLoanApplication(loanApplicationId: string): Promise<Offer[]> {
    this.logger.log(
      `Fetching offers for loan application: ${loanApplicationId}`,
    );

    return await this.offerRepository.find({
      where: { loanApplicationId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Update offer status
   * @param id - Offer ID
   * @param status - New status
   * @returns Updated offer
   */
  async updateStatus(id: string, status: OfferStatus): Promise<Offer> {
    this.logger.log(`Updating status for offer: ${id} to ${status}`);

    const offer = await this.findOne(id);

    // Validate status transition
    this.validateStatusTransition(offer.status, status);

    // Check if offer has expired
    if (new Date() > new Date(offer.validUntil) && status === OfferStatus.ACCEPTED) {
      throw new BadRequestException('Cannot accept an expired offer');
    }

    offer.status = status;

    // If accepted, update loan application status to DISBURSED
    if (status === OfferStatus.ACCEPTED) {
      const loanApplication = await this.loanApplicationRepository.findOne({
        where: { id: offer.loanApplicationId },
      });

      if (loanApplication) {
        loanApplication.status = LoanApplicationStatus.DISBURSED;
        await this.loanApplicationRepository.save(loanApplication);
      }
    }

    return await this.offerRepository.save(offer);
  }

  /**
   * Accept an offer
   * @param id - Offer ID
   * @returns Updated offer
   */
  async acceptOffer(id: string): Promise<Offer> {
    return await this.updateStatus(id, OfferStatus.ACCEPTED);
  }

  /**
   * Reject an offer
   * @param id - Offer ID
   * @returns Updated offer
   */
  async rejectOffer(id: string): Promise<Offer> {
    return await this.updateStatus(id, OfferStatus.REJECTED);
  }

  /**
   * Validate status transition
   */
  private validateStatusTransition(
    currentStatus: OfferStatus,
    newStatus: OfferStatus,
  ): void {
    const validTransitions: Record<OfferStatus, OfferStatus[]> = {
      [OfferStatus.ACTIVE]: [
        OfferStatus.ACCEPTED,
        OfferStatus.REJECTED,
        OfferStatus.EXPIRED,
      ],
      [OfferStatus.ACCEPTED]: [],
      [OfferStatus.REJECTED]: [],
      [OfferStatus.EXPIRED]: [],
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }
}

