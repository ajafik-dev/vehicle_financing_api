import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Vehicle } from './vehicle.entity';
import { Offer } from './offer.entity';

/**
 * Loan Application Status Enum
 */
export enum LoanApplicationStatus {
  PENDING = 'PENDING',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  DISBURSED = 'DISBURSED',
  CANCELLED = 'CANCELLED',
}

/**
 * Loan Application Entity
 * Represents a customer's loan application for vehicle financing
 */
@Entity('loan_applications')
export class LoanApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  vehicleId: string;

  @ManyToOne(() => Vehicle, (vehicle) => vehicle.loanApplications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'vehicleId' })
  vehicle: Vehicle;

  // Applicant Information
  @Column({ length: 100 })
  applicantName: string;

  @Column({ length: 100 })
  applicantEmail: string;

  @Column({ length: 20 })
  applicantPhone: string;

  @Column({ type: 'date' })
  dateOfBirth: Date;

  @Column({ length: 200, nullable: true })
  address?: string;

  // Employment Information
  @Column({ length: 100 })
  employmentStatus: string; // e.g., Employed, Self-Employed, Unemployed

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  monthlyIncome: number;

  @Column({ length: 100, nullable: true })
  employer?: string;

  // Loan Details
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  requestedAmount: number; // Amount requested for loan

  @Column({ type: 'int' })
  loanTenureMonths: number; // Loan duration in months

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  interestRate?: number; // Interest rate percentage

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  downPayment?: number; // Down payment amount

  // Credit Information
  @Column({ type: 'int', nullable: true })
  creditScore?: number; // Credit score (300-850)

  @Column({ type: 'boolean', default: false })
  hasExistingLoans: boolean;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  existingLoanAmount: number;

  // Application Status
  @Column({
    type: 'varchar',
    length: 50,
    default: LoanApplicationStatus.PENDING,
  })
  status: LoanApplicationStatus;

  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  @Column({ type: 'boolean', default: false })
  isEligible: boolean; // Determined by eligibility checks

  @Column({ type: 'simple-json', nullable: true })
  eligibilityDetails?: Record<string, any>; // Details of eligibility check

  // Relationships
  @OneToMany(() => Offer, (offer) => offer.loanApplication)
  offers: Offer[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

