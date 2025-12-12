import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Valuation } from '../../entities/valuation.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { VinLookupService } from '../../services/vin-lookup.service';

/**
 * Valuations Service
 * Handles vehicle valuation business logic
 */
@Injectable()
export class ValuationsService {
  private readonly logger = new Logger(ValuationsService.name);

  constructor(
    @InjectRepository(Valuation)
    private readonly valuationRepository: Repository<Valuation>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    private readonly vinLookupService: VinLookupService,
  ) {}

  /**
   * Request vehicle valuation
   * @param vehicleId - Vehicle ID
   * @returns Created valuation
   */
  async requestValuation(vehicleId: string): Promise<Valuation> {
    this.logger.log(`Requesting valuation for vehicle: ${vehicleId}`);

    // Find vehicle
    const vehicle = await this.vehicleRepository.findOne({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${vehicleId} not found`);
    }

    // Validate vehicle has required data for valuation
    if (!vehicle.make || !vehicle.model || !vehicle.year) {
      throw new BadRequestException(
        'Vehicle must have make, model, and year for valuation',
      );
    }

    // Get valuation from service
    const valuationData = await this.vinLookupService.getVehicleValuation({
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      mileage: vehicle.mileage,
      condition: vehicle.condition,
    });

    // Create valuation record
    const valuation = this.valuationRepository.create({
      vehicleId,
      estimatedValue: valuationData.estimatedValue,
      minValue: valuationData.minValue,
      maxValue: valuationData.maxValue,
      currency: valuationData.currency,
      confidenceScore: valuationData.confidenceScore,
      valuationSource: 'Internal Model',
      notes: `Valuation for ${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    });

    return await this.valuationRepository.save(valuation);
  }

  /**
   * Get all valuations
   * @returns Array of valuations
   */
  async findAll(): Promise<Valuation[]> {
    this.logger.log('Fetching all valuations');
    return await this.valuationRepository.find({
      relations: ['vehicle'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get valuation by ID
   * @param id - Valuation ID
   * @returns Valuation
   */
  async findOne(id: string): Promise<Valuation> {
    this.logger.log(`Fetching valuation with ID: ${id}`);

    const valuation = await this.valuationRepository.findOne({
      where: { id },
      relations: ['vehicle'],
    });

    if (!valuation) {
      throw new NotFoundException(`Valuation with ID ${id} not found`);
    }

    return valuation;
  }

  /**
   * Get valuations for a specific vehicle
   * @param vehicleId - Vehicle ID
   * @returns Array of valuations
   */
  async findByVehicle(vehicleId: string): Promise<Valuation[]> {
    this.logger.log(`Fetching valuations for vehicle: ${vehicleId}`);

    const vehicle = await this.vehicleRepository.findOne({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${vehicleId} not found`);
    }

    return await this.valuationRepository.find({
      where: { vehicleId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get latest valuation for a vehicle
   * @param vehicleId - Vehicle ID
   * @returns Latest valuation
   */
  async getLatestValuation(vehicleId: string): Promise<Valuation | null> {
    this.logger.log(`Fetching latest valuation for vehicle: ${vehicleId}`);

    const valuations = await this.findByVehicle(vehicleId);
    return valuations.length > 0 ? valuations[0] : null;
  }
}
