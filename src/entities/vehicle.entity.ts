import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Valuation } from './valuation.entity';
import { LoanApplication } from './loan-application.entity';

/**
 * Vehicle Entity
 * Represents a vehicle in the system with all its details
 */
@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 17 })
  vin: string; // Vehicle Identification Number (17 characters)

  @Column({ length: 100 })
  make: string; // e.g., Toyota, Honda, Ford

  @Column({ length: 100 })
  model: string; // e.g., Camry, Accord, F-150

  @Column({ type: 'int' })
  year: number; // Manufacturing year

  @Column({ type: 'int', default: 0 })
  mileage: number; // Current mileage in kilometers

  @Column({ length: 50, nullable: true })
  color?: string;

  @Column({ length: 50, nullable: true })
  transmission?: string; // e.g., Automatic, Manual

  @Column({ length: 50, nullable: true })
  fuelType?: string; // e.g., Petrol, Diesel, Electric, Hybrid

  @Column({ length: 100, nullable: true })
  engineSize?: string; // e.g., 2.0L, 3.5L V6

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ length: 50, nullable: true })
  condition?: string; // e.g., Excellent, Good, Fair, Poor

  @Column({ type: 'simple-json', nullable: true })
  features?: string[]; // Additional features like GPS, Sunroof, etc.

  // Relationships
  @OneToMany(() => Valuation, (valuation) => valuation.vehicle)
  valuations: Valuation[];

  @OneToMany(() => LoanApplication, (loanApplication) => loanApplication.vehicle)
  loanApplications: LoanApplication[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

