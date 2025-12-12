import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Vehicle } from './vehicle.entity';

/**
 * Valuation Entity
 * Represents a vehicle valuation request and result
 */
@Entity('valuations')
export class Valuation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  vehicleId: string;

  @ManyToOne(() => Vehicle, (vehicle) => vehicle.valuations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'vehicleId' })
  vehicle: Vehicle;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  estimatedValue: number; // Estimated market value

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  minValue?: number; // Minimum estimated value

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  maxValue?: number; // Maximum estimated value

  @Column({ length: 50 })
  currency: string; // e.g., USD, NGN, EUR

  @Column({ length: 100, nullable: true })
  valuationSource?: string; // e.g., RapidAPI, Internal Model

  @Column({ type: 'simple-json', nullable: true })
  marketData?: Record<string, any>; // Additional market data from API

  @Column({ type: 'text', nullable: true })
  notes?: string; // Additional notes about the valuation

  @Column({ type: 'int', default: 100 })
  confidenceScore: number; // Confidence score (0-100)

  @CreateDateColumn()
  createdAt: Date;
}

