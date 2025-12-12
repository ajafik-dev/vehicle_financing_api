import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from '../../entities/vehicle.entity';
import { CreateVehicleDto } from '../../dto/create-vehicle.dto';
import { VinLookupService } from '../../services/vin-lookup.service';

/**
 * Vehicles Service
 * Handles business logic for vehicle operations
 */
@Injectable()
export class VehiclesService {
  private readonly logger = new Logger(VehiclesService.name);

  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    private readonly vinLookupService: VinLookupService,
  ) {}

  /**
   * Create a new vehicle
   * @param createVehicleDto - Vehicle data
   * @returns Created vehicle
   */
  async create(createVehicleDto: CreateVehicleDto): Promise<Vehicle> {
    this.logger.log(`Creating vehicle with VIN: ${createVehicleDto.vin}`);

    // Check if vehicle with VIN already exists
    const existingVehicle = await this.vehicleRepository.findOne({
      where: { vin: createVehicleDto.vin },
    });

    if (existingVehicle) {
      throw new ConflictException(
        `Vehicle with VIN ${createVehicleDto.vin} already exists`,
      );
    }

    const vehicle = this.vehicleRepository.create(createVehicleDto);
    return await this.vehicleRepository.save(vehicle);
  }

  /**
   * Create vehicle from VIN lookup
   * Fetches vehicle data from external API and creates vehicle record
   * @param vin - Vehicle Identification Number
   * @returns Created vehicle
   */
  async createFromVin(vin: string): Promise<Vehicle> {
    this.logger.log(`Creating vehicle from VIN lookup: ${vin}`);

    // Check if vehicle already exists
    const existingVehicle = await this.vehicleRepository.findOne({
      where: { vin },
    });

    if (existingVehicle) {
      throw new ConflictException(`Vehicle with VIN ${vin} already exists`);
    }

    // Lookup vehicle data from external API
    const vehicleData = await this.vinLookupService.lookupVehicleByVin(vin);

    // Create vehicle from API data
    const vehicle = this.vehicleRepository.create({
      vin,
      make: vehicleData.make,
      model: vehicleData.model,
      year: vehicleData.year,
      mileage: 0, // Default mileage, should be updated by user
      transmission: vehicleData.transmission,
      fuelType: vehicleData.fuelType,
      engineSize: vehicleData.engineSize,
    });

    return await this.vehicleRepository.save(vehicle);
  }

  /**
   * Get all vehicles
   * @returns Array of vehicles
   */
  async findAll(): Promise<Vehicle[]> {
    this.logger.log('Fetching all vehicles');
    return await this.vehicleRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get vehicle by ID
   * @param id - Vehicle ID
   * @returns Vehicle
   */
  async findOne(id: string): Promise<Vehicle> {
    this.logger.log(`Fetching vehicle with ID: ${id}`);

    const vehicle = await this.vehicleRepository.findOne({
      where: { id },
      relations: ['valuations', 'loanApplications'],
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }

    return vehicle;
  }

  /**
   * Get vehicle by VIN
   * @param vin - Vehicle Identification Number
   * @returns Vehicle
   */
  async findByVin(vin: string): Promise<Vehicle> {
    this.logger.log(`Fetching vehicle with VIN: ${vin}`);

    const vehicle = await this.vehicleRepository.findOne({
      where: { vin },
      relations: ['valuations', 'loanApplications'],
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with VIN ${vin} not found`);
    }

    return vehicle;
  }

  /**
   * Update vehicle
   * @param id - Vehicle ID
   * @param updateData - Updated vehicle data
   * @returns Updated vehicle
   */
  async update(
    id: string,
    updateData: Partial<CreateVehicleDto>,
  ): Promise<Vehicle> {
    this.logger.log(`Updating vehicle with ID: ${id}`);

    const vehicle = await this.findOne(id);

    // Update vehicle properties
    Object.assign(vehicle, updateData);

    return await this.vehicleRepository.save(vehicle);
  }

  /**
   * Delete vehicle
   * @param id - Vehicle ID
   */
  async remove(id: string): Promise<void> {
    this.logger.log(`Deleting vehicle with ID: ${id}`);

    const vehicle = await this.findOne(id);
    await this.vehicleRepository.remove(vehicle);
  }
}

