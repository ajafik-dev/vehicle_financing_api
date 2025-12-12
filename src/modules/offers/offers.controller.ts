import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  ValidationPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { OffersService } from './offers.service';
import { CreateOfferDto } from '../../dto/create-offer.dto';
import { Offer } from '../../entities/offer.entity';

/**
 * Offers Controller
 * Handles HTTP requests for loan offer operations
 */
@ApiTags('Offers')
@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  /**
   * Create a new loan offer
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new loan offer',
    description: 'Creates a loan offer for an approved loan application',
  })
  @ApiResponse({
    status: 201,
    description: 'Offer created successfully',
    type: Offer,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 404, description: 'Loan application not found' })
  async create(
    @Body(ValidationPipe) createOfferDto: CreateOfferDto,
  ): Promise<Offer> {
    return await this.offersService.create(createOfferDto);
  }

  /**
   * Get all offers
   */
  @Get()
  @ApiOperation({ summary: 'Get all offers' })
  @ApiResponse({
    status: 200,
    description: 'List of all offers',
    type: [Offer],
  })
  async findAll(): Promise<Offer[]> {
    return await this.offersService.findAll();
  }

  /**
   * Get offer by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get offer by ID' })
  @ApiParam({ name: 'id', description: 'Offer UUID' })
  @ApiResponse({
    status: 200,
    description: 'Offer found',
    type: Offer,
  })
  @ApiResponse({ status: 404, description: 'Offer not found' })
  async findOne(@Param('id') id: string): Promise<Offer> {
    return await this.offersService.findOne(id);
  }

  /**
   * Get offers by loan application
   */
  @Get('loan-application/:loanApplicationId')
  @ApiOperation({
    summary: 'Get offers by loan application',
    description: 'Returns all offers for a specific loan application',
  })
  @ApiParam({ name: 'loanApplicationId', description: 'Loan application UUID' })
  @ApiResponse({
    status: 200,
    description: 'List of offers for the loan application',
    type: [Offer],
  })
  async findByLoanApplication(
    @Param('loanApplicationId') loanApplicationId: string,
  ): Promise<Offer[]> {
    return await this.offersService.findByLoanApplication(loanApplicationId);
  }

  /**
   * Accept an offer
   */
  @Patch(':id/accept')
  @ApiOperation({
    summary: 'Accept an offer',
    description: 'Accepts a loan offer and updates loan application status',
  })
  @ApiParam({ name: 'id', description: 'Offer UUID' })
  @ApiResponse({
    status: 200,
    description: 'Offer accepted successfully',
    type: Offer,
  })
  @ApiResponse({ status: 400, description: 'Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Offer not found' })
  async acceptOffer(@Param('id') id: string): Promise<Offer> {
    return await this.offersService.acceptOffer(id);
  }

  /**
   * Reject an offer
   */
  @Patch(':id/reject')
  @ApiOperation({
    summary: 'Reject an offer',
    description: 'Rejects a loan offer',
  })
  @ApiParam({ name: 'id', description: 'Offer UUID' })
  @ApiResponse({
    status: 200,
    description: 'Offer rejected successfully',
    type: Offer,
  })
  @ApiResponse({ status: 400, description: 'Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Offer not found' })
  async rejectOffer(@Param('id') id: string): Promise<Offer> {
    return await this.offersService.rejectOffer(id);
  }
}

