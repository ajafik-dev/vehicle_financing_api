import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

/**
 * VIN Lookup Service
 * Integrates with external APIs to fetch vehicle information and valuation
 * Can be configured to use RapidAPI or simulate data for testing
 */
@Injectable()
export class VinLookupService {
  private readonly logger = new Logger(VinLookupService.name);
  private readonly useSimulation = true; // Set to false to use real API

  /**
   * Lookup vehicle information by VIN
   * @param vin - Vehicle Identification Number
   * @returns Vehicle information from API or simulated data
   */
  async lookupVehicleByVin(vin: string): Promise<any> {
    this.logger.log(`Looking up VIN: ${vin}`);

    if (this.useSimulation) {
      return this.simulateVinLookup(vin);
    }

    try {
      // Example integration with RapidAPI VIN Lookup
      // To use real API:
      // 1. Sign up at https://rapidapi.com/
      // 2. Subscribe to "VIN lookup" by Jack Roe (free tier available)
      // 3. Get your API key
      // 4. Set RAPIDAPI_KEY in .env file
      // 5. Set useSimulation = false

      const response = await axios.get(
        `https://vin-lookup-by-api-ninjas.p.rapidapi.com/v1/vinlookup`,
        {
          params: { vin },
          headers: {
            'X-RapidAPI-Key': process.env.RAPIDAPI_KEY || '',
            'X-RapidAPI-Host': 'vin-lookup-by-api-ninjas.p.rapidapi.com',
          },
        },
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Error looking up VIN: ${error.message}`);
      // Fallback to simulation if API fails
      return this.simulateVinLookup(vin);
    }
  }

  /**
   * Get vehicle valuation estimate
   * @param vehicleData - Vehicle information
   * @returns Estimated valuation data
   */
  async getVehicleValuation(vehicleData: {
    make: string;
    model: string;
    year: number;
    mileage: number;
    condition?: string;
  }): Promise<{
    estimatedValue: number;
    minValue: number;
    maxValue: number;
    currency: string;
    confidenceScore: number;
  }> {
    this.logger.log(
      `Calculating valuation for ${vehicleData.year} ${vehicleData.make} ${vehicleData.model}`,
    );

    // Simulated valuation logic
    // In production, this would call a real valuation API or ML model
    const baseValue = this.calculateBaseValue(
      vehicleData.year,
      vehicleData.make,
    );
    const mileageAdjustment = this.calculateMileageAdjustment(
      vehicleData.mileage,
    );
    const conditionAdjustment = this.calculateConditionAdjustment(
      vehicleData.condition,
    );

    const estimatedValue = baseValue * mileageAdjustment * conditionAdjustment;
    const variance = estimatedValue * 0.15; // 15% variance

    return {
      estimatedValue: Math.round(estimatedValue),
      minValue: Math.round(estimatedValue - variance),
      maxValue: Math.round(estimatedValue + variance),
      currency: 'USD',
      confidenceScore: 85,
    };
  }

  /**
   * Simulate VIN lookup for testing purposes
   * @param vin - Vehicle Identification Number
   * @returns Simulated vehicle data
   */
  private simulateVinLookup(vin: string): any {
    // Generate realistic simulated data based on VIN
    const makes = ['Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes-Benz', 'Nissan'];
    const models = ['Camry', 'Accord', 'F-150', 'X5', 'C-Class', 'Altima'];
    const transmissions = ['Automatic', 'Manual'];
    const fuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];

    const hash = vin.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const year = 2015 + (hash % 9); // Years 2015-2023

    return {
      vin,
      make: makes[hash % makes.length],
      model: models[hash % models.length],
      year,
      transmission: transmissions[hash % transmissions.length],
      fuelType: fuelTypes[hash % fuelTypes.length],
      engineSize: '2.0L',
    };
  }

  /**
   * Calculate base value based on year and make
   */
  private calculateBaseValue(year: number, make: string): number {
    const currentYear = new Date().getFullYear();
    const age = currentYear - year;

    // Base values for different makes (in USD)
    const makeValues: Record<string, number> = {
      Toyota: 25000,
      Honda: 24000,
      Ford: 22000,
      BMW: 35000,
      'Mercedes-Benz': 40000,
      Nissan: 20000,
    };

    const baseValue = makeValues[make] || 20000;

    // Depreciation: 15% per year for first 5 years, then 10% per year
    let depreciatedValue = baseValue;
    for (let i = 0; i < age; i++) {
      const depreciationRate = i < 5 ? 0.15 : 0.10;
      depreciatedValue *= 1 - depreciationRate;
    }

    return depreciatedValue;
  }

  /**
   * Calculate mileage adjustment factor
   */
  private calculateMileageAdjustment(mileage: number): number {
    // Average mileage is 12,000 miles/year
    // Adjust value based on mileage
    if (mileage < 50000) return 1.1; // Low mileage premium
    if (mileage < 100000) return 1.0; // Average
    if (mileage < 150000) return 0.85; // High mileage discount
    return 0.7; // Very high mileage
  }

  /**
   * Calculate condition adjustment factor
   */
  private calculateConditionAdjustment(condition?: string): number {
    const conditionFactors: Record<string, number> = {
      Excellent: 1.15,
      Good: 1.0,
      Fair: 0.85,
      Poor: 0.65,
    };

    return conditionFactors[condition || 'Good'] || 1.0;
  }
}

