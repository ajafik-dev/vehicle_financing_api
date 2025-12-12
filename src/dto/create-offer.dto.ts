import {
  IsUUID,
  IsNumber,
  IsInt,
  IsDateString,
  IsOptional,
  IsObject,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for creating a loan offer
 */
export class CreateOfferDto {
  @ApiProperty({
    description: 'Loan application ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  loanApplicationId: string;

  @ApiProperty({
    description: 'Approved loan amount in USD',
    example: 18000,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  approvedAmount: number;

  @ApiProperty({
    description: 'Annual interest rate percentage',
    example: 8.5,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  interestRate: number;

  @ApiProperty({
    description: 'Loan tenure in months',
    example: 36,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  tenureMonths: number;

  @ApiProperty({
    description: 'Monthly payment amount in USD',
    example: 567.89,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  monthlyPayment: number;

  @ApiProperty({
    description: 'Total amount payable over loan tenure in USD',
    example: 20444.04,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  totalPayable: number;

  @ApiPropertyOptional({
    description: 'One-time processing fee in USD',
    example: 500,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  processingFee?: number;

  @ApiProperty({
    description: 'Offer validity date (YYYY-MM-DD)',
    example: '2024-12-31',
  })
  @IsDateString()
  validUntil: string;

  @ApiPropertyOptional({
    description: 'Additional terms and conditions',
    example: { earlyPaymentPenalty: false, insuranceRequired: true },
  })
  @IsOptional()
  @IsObject()
  terms?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Additional notes about the offer',
    example: 'Special promotional rate',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
