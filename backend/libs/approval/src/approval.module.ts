import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApprovalController } from './controllers/approval.controller';
import { ApprovalService } from './services/approval.service';
import { ApprovalStateMachineService } from './services/approval-state-machine.service';
import { ApprovalFlow } from './entities/approval-flow.entity';
import { ApprovalRecord } from './entities/approval-record.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApprovalFlow, ApprovalRecord]),
  ],
  controllers: [ApprovalController],
  providers: [ApprovalService, ApprovalStateMachineService],
  exports: [
    ApprovalService,
    ApprovalStateMachineService,
    TypeOrmModule,
  ],
})
export class ApprovalModule {}
