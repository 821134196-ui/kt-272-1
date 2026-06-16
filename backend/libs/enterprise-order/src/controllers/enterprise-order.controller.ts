import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { AuthGuard } from '@giftbox/common';
import { EnterpriseOrderService } from '../services/enterprise-order.service';
import { BudgetValidatorService, EnterpriseBudget } from '../services/budget-validator.service';
import { ContractService } from '../services/contract.service';
import { EnterpriseOrder } from '../entities/enterprise-order.entity';
import { OrderBatch } from '../entities/order-batch.entity';
import { Contract } from '../entities/contract.entity';
import { CreateOrderDto } from '../dto/create-order.dto';
import { CreateBatchDto, ShipBatchDto, RejectOrderDto, CancelOrderDto } from '../dto/create-batch.dto';
import { IOrderSummary } from '../interfaces/order-summary.interface';
import { OrderStatus } from '@giftbox/common';

@ApiTags('企业订单')
@Controller('enterprise-orders')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class EnterpriseOrderController {
  constructor(
    private readonly enterpriseOrderService: EnterpriseOrderService,
    private readonly budgetValidatorService: BudgetValidatorService,
    private readonly contractService: ContractService,
  ) {}

  @Post()
  @ApiOperation({ summary: '创建企业订单' })
  @ApiResponse({ status: 201, description: '创建成功', type: EnterpriseOrder })
  @ApiResponse({ status: 400, description: '参数错误或预算不足' })
  async createOrder(@Body() createOrderDto: CreateOrderDto): Promise<EnterpriseOrder> {
    return this.enterpriseOrderService.createOrder(createOrderDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取订单详情' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: EnterpriseOrder })
  @ApiResponse({ status: 404, description: '订单不存在' })
  async getOrder(@Param('id') orderId: string): Promise<EnterpriseOrder> {
    return this.enterpriseOrderService.getOrderById(orderId);
  }

  @Get(':id/summary')
  @ApiOperation({ summary: '获取订单汇总信息' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getOrderSummary(@Param('id') orderId: string): Promise<IOrderSummary> {
    return this.enterpriseOrderService.getOrderSummary(orderId);
  }

  @Post(':id/submit-approval')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '提交订单审批' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '提交成功', type: EnterpriseOrder })
  @ApiResponse({ status: 400, description: '状态不允许或订单为空' })
  async submitForApproval(@Param('id') orderId: string): Promise<EnterpriseOrder> {
    return this.enterpriseOrderService.submitForApproval(orderId);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '审批通过订单' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '审批通过', type: EnterpriseOrder })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async approveOrder(@Param('id') orderId: string): Promise<EnterpriseOrder> {
    return this.enterpriseOrderService.approveOrder(orderId);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '驳回订单' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '驳回成功', type: EnterpriseOrder })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async rejectOrder(
    @Param('id') orderId: string,
    @Body() rejectOrderDto: RejectOrderDto,
  ): Promise<EnterpriseOrder> {
    return this.enterpriseOrderService.rejectOrder(orderId, rejectOrderDto.reason);
  }

  @Post(':id/start-processing')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '开始处理订单' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '开始处理', type: EnterpriseOrder })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async startProcessing(@Param('id') orderId: string): Promise<EnterpriseOrder> {
    return this.enterpriseOrderService.startProcessing(orderId);
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '完成订单' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '完成成功', type: EnterpriseOrder })
  @ApiResponse({ status: 400, description: '状态不允许或存在未送达批次' })
  async completeOrder(@Param('id') orderId: string): Promise<EnterpriseOrder> {
    return this.enterpriseOrderService.completeOrder(orderId);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '取消订单' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '取消成功', type: EnterpriseOrder })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async cancelOrder(
    @Param('id') orderId: string,
    @Body() cancelOrderDto: CancelOrderDto,
  ): Promise<EnterpriseOrder> {
    return this.enterpriseOrderService.cancelOrder(orderId, cancelOrderDto.reason);
  }

  @Get(':id/transitions')
  @ApiOperation({ summary: '获取订单可转换的状态' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: [String] })
  async getAvailableTransitions(@Param('id') orderId: string): Promise<OrderStatus[]> {
    const order = await this.enterpriseOrderService.getOrderById(orderId);
    return this.enterpriseOrderService.getAvailableTransitions(order.status);
  }

  @Post(':id/batches')
  @ApiOperation({ summary: '创建订单批次' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 201, description: '创建成功', type: OrderBatch })
  @ApiResponse({ status: 400, description: '状态不允许或订单项不存在' })
  async createBatch(
    @Param('id') orderId: string,
    @Body() createBatchDto: CreateBatchDto,
  ): Promise<OrderBatch> {
    return this.enterpriseOrderService.createBatch(orderId, createBatchDto);
  }

  @Get('batches/:batchId')
  @ApiOperation({ summary: '获取批次详情' })
  @ApiParam({ name: 'batchId', description: '批次ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: OrderBatch })
  @ApiResponse({ status: 404, description: '批次不存在' })
  async getBatch(@Param('batchId') batchId: string): Promise<OrderBatch> {
    return this.enterpriseOrderService.getBatchById(batchId);
  }

  @Post('batches/:batchId/ship')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '批次发货' })
  @ApiParam({ name: 'batchId', description: '批次ID' })
  @ApiResponse({ status: 200, description: '发货成功', type: OrderBatch })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async shipBatch(
    @Param('batchId') batchId: string,
    @Body() shipBatchDto: ShipBatchDto,
  ): Promise<OrderBatch> {
    return this.enterpriseOrderService.shipBatch(batchId, shipBatchDto);
  }

  @Post('batches/:batchId/deliver')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '确认批次送达' })
  @ApiParam({ name: 'batchId', description: '批次ID' })
  @ApiResponse({ status: 200, description: '确认成功', type: OrderBatch })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async deliverBatch(@Param('batchId') batchId: string): Promise<OrderBatch> {
    return this.enterpriseOrderService.deliverBatch(batchId);
  }

  @Get('budget/:enterpriseId')
  @ApiOperation({ summary: '获取企业预算信息' })
  @ApiParam({ name: 'enterpriseId', description: '企业ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getEnterpriseBudget(@Param('enterpriseId') enterpriseId: string): Promise<EnterpriseBudget> {
    return this.budgetValidatorService.getEnterpriseBudget(enterpriseId);
  }

  @Get(':id/contracts')
  @ApiOperation({ summary: '获取订单合同列表' })
  @ApiParam({ name: 'id', description: '订单ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: [Contract] })
  async getOrderContracts(@Param('id') orderId: string): Promise<Contract[]> {
    return this.contractService.getContractsByOrderId(orderId);
  }

  @Get('contracts/:contractId')
  @ApiOperation({ summary: '获取合同详情' })
  @ApiParam({ name: 'contractId', description: '合同ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: Contract })
  @ApiResponse({ status: 404, description: '合同不存在' })
  async getContract(@Param('contractId') contractId: string): Promise<Contract> {
    return this.contractService.getContractById(contractId);
  }

  @Post('contracts/:contractId/submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '提交合同签署' })
  @ApiParam({ name: 'contractId', description: '合同ID' })
  @ApiResponse({ status: 200, description: '提交成功', type: Contract })
  async submitContract(@Param('contractId') contractId: string): Promise<Contract> {
    return this.contractService.submitForSignature(contractId);
  }

  @Post('contracts/:contractId/sign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '签署合同' })
  @ApiParam({ name: 'contractId', description: '合同ID' })
  @ApiResponse({ status: 200, description: '签署成功', type: Contract })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async signContract(@Param('contractId') contractId: string): Promise<Contract> {
    return this.contractService.signContract(contractId);
  }
}
