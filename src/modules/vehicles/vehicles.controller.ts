import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from '../../dto/create-vehicle.dto';
import { Vehicle } from '../../entities/vehicle.entity';

/**
 * Vehicles Controller
 * Handles HTTP requests for vehicle operations
 */
@ApiTags('Vehicles')
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  /**
   * Create a new vehicle manually
   */
  @Post()
  @ApiOperation({ summary: 'Create a new vehicle' })
  @ApiResponse({
    status: 201,
    description: 'Vehicle created successfully',
    type: Vehicle,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Vehicle with VIN already exists' })
  async create(
    @Body(ValidationPipe) createVehicleDto: CreateVehicleDto,
  ): Promise<Vehicle> {
    return await this.vehiclesService.create(createVehicleDto);
  }

  /**
   * Create vehicle from VIN lookup
   */
  @Post('from-vin')
  @ApiOperation({
    summary: 'Create vehicle from VIN lookup',
    description: 'Fetches vehicle data from external API using VIN',
  })
  @ApiResponse({
    status: 201,
    description: 'Vehicle created from VIN lookup',
    type: Vehicle,
  })
  @ApiResponse({ status: 409, description: 'Vehicle with VIN already exists' })
  async createFromVin(@Body('vin') vin: string): Promise<Vehicle> {
    return await this.vehiclesService.createFromVin(vin);
  }

  /**
   * Get all vehicles
   */
  @Get()
  @ApiOperation({ summary: 'Get all vehicles' })
  @ApiResponse({
    status: 200,
    description: 'List of all vehicles',
    type: [Vehicle],
  })
  async findAll(): Promise<Vehicle[]> {
    return await this.vehiclesService.findAll();
  }

  /**
   * Get vehicle by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get vehicle by ID' })
  @ApiParam({ name: 'id', description: 'Vehicle UUID' })
  @ApiResponse({
    status: 200,
    description: 'Vehicle found',
    type: Vehicle,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found' })
  async findOne(@Param('id') id: string): Promise<Vehicle> {
    return await this.vehiclesService.findOne(id);
  }

  /**
   * Get vehicle by VIN
   */
  @Get('vin/:vin')
  @ApiOperation({ summary: 'Get vehicle by VIN' })
  @ApiParam({ name: 'vin', description: 'Vehicle Identification Number' })
  @ApiResponse({
    status: 200,
    description: 'Vehicle found',
    type: Vehicle,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found' })
  async findByVin(@Param('vin') vin: string): Promise<Vehicle> {
    return await this.vehiclesService.findByVin(vin);
  }

  /**
   * Update vehicle
   */
  @Put(':id')
  @ApiOperation({ summary: 'Update vehicle' })
  @ApiParam({ name: 'id', description: 'Vehicle UUID' })
  @ApiResponse({
    status: 200,
    description: 'Vehicle updated successfully',
    type: Vehicle,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found' })
  async update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateData: Partial<CreateVehicleDto>,
  ): Promise<Vehicle> {
    return await this.vehiclesService.update(id, updateData);
  }

  /**
   * Delete vehicle
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete vehicle' })
  @ApiParam({ name: 'id', description: 'Vehicle UUID' })
  @ApiResponse({ status: 204, description: 'Vehicle deleted successfully' })
  @ApiResponse({ status: 404, description: 'Vehicle not found' })
  async remove(@Param('id') id: string): Promise<void> {
    return await this.vehiclesService.remove(id);
  }
}

