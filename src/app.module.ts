import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { databaseConfig } from './config/database.config';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { ValuationsModule } from './modules/valuations/valuations.module';
import { LoanApplicationsModule } from './modules/loan-applications/loan-applications.module';
import { OffersModule } from './modules/offers/offers.module';

/**
 * Root Application Module
 * Configures the main application with database and feature modules
 */
@Module({
  imports: [
    // Environment configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Database configuration with TypeORM
    TypeOrmModule.forRoot(databaseConfig),
    // Feature modules
    VehiclesModule,
    ValuationsModule,
    LoanApplicationsModule,
    OffersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
