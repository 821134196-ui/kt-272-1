import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Invoice } from './entities/invoice.entity';
import { Reconciliation } from './entities/reconciliation.entity';
import { CostAllocation } from './entities/cost-allocation.entity';
import { InvoiceService } from './services/invoice.service';
import { ReconciliationService } from './services/reconciliation.service';
import { CostAllocationService } from './services/cost-allocation.service';
import { InvoiceController } from './controllers/invoice.controller';
import { ReconciliationController } from './controllers/reconciliation.controller';
import { CostAllocationController } from './controllers/cost-allocation.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Invoice,
      Reconciliation,
      CostAllocation,
    ]),
  ],
  controllers: [
    InvoiceController,
    ReconciliationController,
    CostAllocationController,
  ],
  providers: [
    InvoiceService,
    ReconciliationService,
    CostAllocationService,
  ],
  exports: [
    InvoiceService,
    ReconciliationService,
    CostAllocationService,
    TypeOrmModule.forFeature([
      Invoice,
      Reconciliation,
      CostAllocation,
    ]),
  ],
})
export class FinanceModule {}
