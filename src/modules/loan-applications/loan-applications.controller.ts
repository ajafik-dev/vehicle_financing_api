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
import { LoanApplicationsService } from './loan-applications.service';
import { CreateLoanApplicationDto } from '../../dto/create-loan-application.dto';
import { UpdateLoanStatusDto } from '../../dto/update-loan-status.dto';
import { LoanApplication } from '../../entities/loan-application.entity';

/**
 * Loan Applications Controller
 * Handles HTTP requests for loan application operations
 */
@ApiTags('Loan Applications')
@Controller('loan-applications')
export class LoanApplicationsController {
  constructor(
    private readonly loanApplicationsService: LoanApplicationsService,
  ) {}

  /**
   * Submit a new loan application
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Submit a new loan application',
    description:
      'Creates a new loan application and performs eligibility check',
  })
  @ApiResponse({
    status: 201,
    description: 'Loan application created successfully',
    type: LoanApplication,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 404, description: 'Vehicle not found' })
  async create(
    @Body(ValidationPipe) createLoanApplicationDto: CreateLoanApplicationDto,
  ): Promise<LoanApplication> {
    return await this.loanApplicationsService.create(createLoanApplicationDto);
  }

  /**
   * Get all loan applications
   */
  @Get()
  @ApiOperation({ summary: 'Get all loan applications' })
  @ApiResponse({
    status: 200,
    description: 'List of all loan applications',
    type: [LoanApplication],
  })
  async findAll(): Promise<LoanApplication[]> {
    return await this.loanApplicationsService.findAll();
  }

  /**
   * Get loan application by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get loan application by ID' })
  @ApiParam({ name: 'id', description: 'Loan application UUID' })
  @ApiResponse({
    status: 200,
    description: 'Loan application found',
    type: LoanApplication,
  })
  @ApiResponse({ status: 404, description: 'Loan application not found' })
  async findOne(@Param('id') id: string): Promise<LoanApplication> {
    return await this.loanApplicationsService.findOne(id);
  }

  /**
   * Update loan application status
   */
  @Patch(':id/status')
  @ApiOperation({
    summary: 'Update loan application status',
    description: 'Updates the status of a loan application',
  })
  @ApiParam({ name: 'id', description: 'Loan application UUID' })
  @ApiResponse({
    status: 200,
    description: 'Status updated successfully',
    type: LoanApplication,
  })
  @ApiResponse({ status: 400, description: 'Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Loan application not found' })
  async updateStatus(
    @Param('id') id: string,
    @Body(ValidationPipe) updateLoanStatusDto: UpdateLoanStatusDto,
  ): Promise<LoanApplication> {
    return await this.loanApplicationsService.updateStatus(
      id,
      updateLoanStatusDto,
    );
  }

  /**
   * Get loan applications by vehicle
   */
  @Get('vehicle/:vehicleId')
  @ApiOperation({
    summary: 'Get loan applications by vehicle',
    description: 'Returns all loan applications for a specific vehicle',
  })
  @ApiParam({ name: 'vehicleId', description: 'Vehicle UUID' })
  @ApiResponse({
    status: 200,
    description: 'List of loan applications for the vehicle',
    type: [LoanApplication],
  })
  async findByVehicle(
    @Param('vehicleId') vehicleId: string,
  ): Promise<LoanApplication[]> {
    return await this.loanApplicationsService.findByVehicle(vehicleId);
  }
}

