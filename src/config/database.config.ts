import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Vehicle } from '../entities/vehicle.entity';
import { Valuation } from '../entities/valuation.entity';
import { LoanApplication } from '../entities/loan-application.entity';
import { Offer } from '../entities/offer.entity';

/**
 * Database Configuration
 * Configures TypeORM to use in-memory SQLite database
 */
export const databaseConfig: TypeOrmModuleOptions = {
  type: 'sqlite',
  database: ':memory:', // In-memory database
  entities: [Vehicle, Valuation, LoanApplication, Offer],
  synchronize: true, // Auto-create database schema (use only in development)
  logging: true, // Enable SQL query logging for debugging
  dropSchema: false, // Don't drop schema on connection
};

