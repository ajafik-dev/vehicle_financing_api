import {
  IsString,
  IsInt,
  IsOptional,
  IsArray,
  Length,
  Min,
  Max,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for creating a new vehicle
 * Includes validation rules for all fields
 */
export class CreateVehicleDto {
  @ApiProperty({
    description: 'Vehicle Identification Number (17 characters)',
    example: '1HGBH41JXMN109186',
    minLength: 17,
    maxLength: 17,
  })
  @IsString()
  @Length(17, 17, { message: 'VIN must be exactly 17 characters' })
  @Matches(/^[A-HJ-NPR-Z0-9]{17}$/, {
    message: 'VIN must contain only valid characters (no I, O, or Q)',
  })
  vin: string;

  @ApiProperty({
    description: 'Vehicle make/manufacturer',
    example: 'Toyota',
  })
  @IsString()
  @Length(1, 100)
  make: string;

  @ApiProperty({
    description: 'Vehicle model',
    example: 'Camry',
  })
  @IsString()
  @Length(1, 100)
  model: string;

  @ApiProperty({
    description: 'Manufacturing year',
    example: 2020,
    minimum: 1900,
    maximum: 2025,
  })
  @IsInt()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @ApiProperty({
    description: 'Current mileage in kilometers',
    example: 50000,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  mileage: number;

  @ApiPropertyOptional({
    description: 'Vehicle color',
    example: 'Silver',
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  color?: string;

  @ApiPropertyOptional({
    description: 'Transmission type',
    example: 'Automatic',
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  transmission?: string;

  @ApiPropertyOptional({
    description: 'Fuel type',
    example: 'Petrol',
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  fuelType?: string;

  @ApiPropertyOptional({
    description: 'Engine size',
    example: '2.0L',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  engineSize?: string;

  @ApiPropertyOptional({
    description: 'Vehicle description',
    example: 'Well-maintained family sedan',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Vehicle condition',
    example: 'Good',
    enum: ['Excellent', 'Good', 'Fair', 'Poor'],
  })
  @IsOptional()
  @IsString()
  condition?: string;

  @ApiPropertyOptional({
    description: 'Additional features',
    example: ['GPS', 'Sunroof', 'Leather Seats'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];
}

