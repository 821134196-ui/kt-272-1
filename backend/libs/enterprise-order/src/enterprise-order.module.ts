import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnterpriseOrderController } from './controllers/enterprise-order.controller';
import { EnterpriseOrderService } from './services/enterprise-order.service';
import { BudgetValidatorService } from './services/budget-validator.service';
import { ContractService } from './services/contract.service';
import { EnterpriseOrder } from './entities/enterprise-order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderBatch } from './entities/order-batch.entity';
import { Contract } from './entities/contract.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([EnterpriseOrder, OrderItem, OrderBatch, Contract]),
  ],
  controllers: [EnterpriseOrderController],
  providers: [EnterpriseOrderService, BudgetValidatorService, ContractService],
  exports: [
    EnterpriseOrderService,
    BudgetValidatorService,
    ContractService,
    TypeOrmModule,
  ],
})
export class EnterpriseOrderModule {}
