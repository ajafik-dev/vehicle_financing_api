import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LoanApplicationStatus } from '../entities/loan-application.entity';

/**
 * DTO for updating loan application status
 */
export class UpdateLoanStatusDto {
  @ApiProperty({
    description: 'New loan application status',
    enum: LoanApplicationStatus,
    example: LoanApplicationStatus.APPROVED,
  })
  @IsEnum(LoanApplicationStatus)
  status: LoanApplicationStatus;

  @ApiPropertyOptional({
    description: 'Reason for rejection (required if status is REJECTED)',
    example: 'Insufficient income',
  })
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}

