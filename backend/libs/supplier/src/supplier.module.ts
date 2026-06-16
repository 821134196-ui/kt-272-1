import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Supplier } from './entities/supplier.entity';
import { SupplierItem } from './entities/supplier-item.entity';
import { ProductionPlan } from './entities/production-plan.entity';
import { SupplierService } from './services/supplier.service';
import { ProductionService } from './services/production.service';
import { SupplierController } from './controllers/supplier.controller';
import { ProductionController } from './controllers/production.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Supplier,
      SupplierItem,
      ProductionPlan,
    ]),
  ],
  controllers: [
    SupplierController,
    ProductionController,
  ],
  providers: [
    SupplierService,
    ProductionService,
  ],
  exports: [
    SupplierService,
    ProductionService,
    TypeOrmModule.forFeature([
      Supplier,
      SupplierItem,
      ProductionPlan,
    ]),
  ],
})
export class SupplierModule {}
