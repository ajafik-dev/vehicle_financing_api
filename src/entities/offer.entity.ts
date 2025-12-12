import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { LoanApplication } from './loan-application.entity';

/**
 * Offer Status Enum
 */
export enum OfferStatus {
  ACTIVE = 'ACTIVE',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

/**
 * Offer Entity
 * Represents a loan offer made to an applicant
 */
@Entity('offers')
export class Offer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  loanApplicationId: string;

  @ManyToOne(
    () => LoanApplication,
    (loanApplication) => loanApplication.offers,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ name: 'loanApplicationId' })
  loanApplication: LoanApplication;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  approvedAmount: number; // Approved loan amount

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  interestRate: number; // Annual interest rate percentage

  @Column({ type: 'int' })
  tenureMonths: number; // Loan tenure in months

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  monthlyPayment: number; // Calculated monthly payment

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalPayable: number; // Total amount to be paid over loan tenure

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  processingFee?: number; // One-time processing fee

  @Column({ type: 'varchar', length: 50, default: OfferStatus.ACTIVE })
  status: OfferStatus;

  @Column({ type: 'date' })
  validUntil: Date; // Offer expiry date

  @Column({ type: 'simple-json', nullable: true })
  terms?: Record<string, any>; // Additional terms and conditions

  @Column({ type: 'text', nullable: true })
  notes?: string; // Additional notes about the offer

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

