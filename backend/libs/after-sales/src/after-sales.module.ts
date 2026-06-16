import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SignOffController } from './controllers/sign-off.controller';
import { AfterSalesAdminController } from './controllers/after-sales-admin.controller';
import { SignOffService } from './services/sign-off.service';
import { AfterSalesService } from './services/after-sales.service';
import { ReturnExchangeService } from './services/return-exchange.service';
import { AfterSalesStateMachineService } from './services/after-sales-state-machine.service';
import { SignOff } from './entities/sign-off.entity';
import { AfterSalesRequest } from './entities/after-sales-request.entity';
import { AfterSalesItem } from './entities/after-sales-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([SignOff, AfterSalesRequest, AfterSalesItem]),
  ],
  controllers: [SignOffController, AfterSalesAdminController],
  providers: [
    SignOffService,
    AfterSalesService,
    ReturnExchangeService,
    AfterSalesStateMachineService,
  ],
  exports: [
    SignOffService,
    AfterSalesService,
    ReturnExchangeService,
    AfterSalesStateMachineService,
    TypeOrmModule,
  ],
})
export class AfterSalesModule {}
