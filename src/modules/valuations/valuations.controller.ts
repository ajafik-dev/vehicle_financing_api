import {
  Controller,
  Get,
  Post,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { ValuationsService } from './valuations.service';
import { Valuation } from '../../entities/valuation.entity';

/**
 * Valuations Controller
 * Handles HTTP requests for vehicle valuation operations
 */
@ApiTags('Valuations')
@Controller('valuations')
export class ValuationsController {
  constructor(private readonly valuationsService: ValuationsService) {}

  /**
   * Request valuation for a vehicle
   */
  @Post('vehicle/:vehicleId')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Request vehicle valuation',
    description: 'Creates a new valuation for the specified vehicle',
  })
  @ApiParam({ name: 'vehicleId', description: 'Vehicle UUID' })
  @ApiResponse({
    status: 201,
    description: 'Valuation created successfully',
    type: Valuation,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found' })
  @ApiResponse({
    status: 400,
    description: 'Vehicle missing required data for valuation',
  })
  async requestValuation(
    @Param('vehicleId') vehicleId: string,
  ): Promise<Valuation> {
    return await this.valuationsService.requestValuation(vehicleId);
  }

  /**
   * Get all valuations
   */
  @Get()
  @ApiOperation({ summary: 'Get all valuations' })
  @ApiResponse({
    status: 200,
    description: 'List of all valuations',
    type: [Valuation],
  })
  async findAll(): Promise<Valuation[]> {
    return await this.valuationsService.findAll();
  }

  /**
   * Get valuation by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get valuation by ID' })
  @ApiParam({ name: 'id', description: 'Valuation UUID' })
  @ApiResponse({
    status: 200,
    description: 'Valuation found',
    type: Valuation,
  })
  @ApiResponse({ status: 404, description: 'Valuation not found' })
  async findOne(@Param('id') id: string): Promise<Valuation> {
    return await this.valuationsService.findOne(id);
  }

  /**
   * Get all valuations for a vehicle
   */
  @Get('vehicle/:vehicleId/all')
  @ApiOperation({
    summary: 'Get all valuations for a vehicle',
    description: 'Returns all valuation history for the specified vehicle',
  })
  @ApiParam({ name: 'vehicleId', description: 'Vehicle UUID' })
  @ApiResponse({
    status: 200,
    description: 'List of valuations for the vehicle',
    type: [Valuation],
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found' })
  async findByVehicle(
    @Param('vehicleId') vehicleId: string,
  ): Promise<Valuation[]> {
    return await this.valuationsService.findByVehicle(vehicleId);
  }

  /**
   * Get latest valuation for a vehicle
   */
  @Get('vehicle/:vehicleId/latest')
  @ApiOperation({
    summary: 'Get latest valuation for a vehicle',
    description: 'Returns the most recent valuation for the specified vehicle',
  })
  @ApiParam({ name: 'vehicleId', description: 'Vehicle UUID' })
  @ApiResponse({
    status: 200,
    description: 'Latest valuation for the vehicle',
    type: Valuation,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found' })
  async getLatestValuation(
    @Param('vehicleId') vehicleId: string,
  ): Promise<Valuation | null> {
    return await this.valuationsService.getLatestValuation(vehicleId);
  }
}

