import {
  IsString,
  IsEmail,
  IsInt,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsDateString,
  IsUUID,
  Min,
  Max,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for creating a loan application
 */
export class CreateLoanApplicationDto {
  @ApiProperty({
    description: 'Vehicle ID for which loan is requested',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  vehicleId: string;

  @ApiProperty({
    description: 'Applicant full name',
    example: 'John Doe',
  })
  @IsString()
  @Length(2, 100)
  applicantName: string;

  @ApiProperty({
    description: 'Applicant email address',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  applicantEmail: string;

  @ApiProperty({
    description: 'Applicant phone number',
    example: '+1234567890',
  })
  @IsString()
  @Length(10, 20)
  applicantPhone: string;

  @ApiProperty({
    description: 'Date of birth (YYYY-MM-DD)',
    example: '1990-01-15',
  })
  @IsDateString()
  dateOfBirth: string;

  @ApiPropertyOptional({
    description: 'Residential address',
    example: '123 Main St, City, State 12345',
  })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  address?: string;

  @ApiProperty({
    description: 'Employment status',
    example: 'Employed',
    enum: ['Employed', 'Self-Employed', 'Unemployed', 'Retired'],
  })
  @IsString()
  employmentStatus: string;

  @ApiProperty({
    description: 'Monthly income in USD',
    example: 5000,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  monthlyIncome: number;

  @ApiPropertyOptional({
    description: 'Employer name',
    example: 'Acme Corporation',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  employer?: string;

  @ApiProperty({
    description: 'Requested loan amount in USD',
    example: 20000,
    minimum: 1000,
  })
  @IsNumber()
  @Min(1000)
  requestedAmount: number;

  @ApiProperty({
    description: 'Loan tenure in months',
    example: 36,
    minimum: 6,
    maximum: 84,
  })
  @IsInt()
  @Min(6)
  @Max(84)
  loanTenureMonths: number;

  @ApiPropertyOptional({
    description: 'Down payment amount in USD',
    example: 5000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  downPayment?: number;

  @ApiPropertyOptional({
    description: 'Credit score (300-850)',
    example: 720,
    minimum: 300,
    maximum: 850,
  })
  @IsOptional()
  @IsInt()
  @Min(300)
  @Max(850)
  creditScore?: number;

  @ApiPropertyOptional({
    description: 'Whether applicant has existing loans',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  hasExistingLoans?: boolean;

  @ApiPropertyOptional({
    description: 'Total amount of existing loans in USD',
    example: 0,
    minimum: 0,
    default: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  existingLoanAmount?: number;
}

