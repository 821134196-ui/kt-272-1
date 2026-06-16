import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard, RolesGuard, Roles, ResponseDto } from '@giftbox/common';
import { AfterSalesService } from '../services/after-sales.service';
import { ReturnExchangeService } from '../services/return-exchange.service';
import { AfterSalesStateMachineService } from '../services/after-sales-state-machine.service';
import {
  CreateAfterSalesDto,
  ApproveAfterSalesDto,
  RejectAfterSalesDto,
  CloseAfterSalesDto,
  ProcessRefundDto,
  CompleteRefundDto,
  ReissueShipmentDto,
  CreateReturnShipmentDto,
  ReceiveReturnDto,
  AfterSalesQueryDto,
} from '../dto';
import { AfterSalesRequest } from '../entities/after-sales-request.entity';
import { AfterSalesStatus, AfterSalesType } from '../enums';

@ApiTags('管理端-售后管理')
@Controller('admin/after-sales')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class AfterSalesAdminController {
  constructor(
    private readonly afterSalesService: AfterSalesService,
    private readonly returnExchangeService: ReturnExchangeService,
    private readonly stateMachineService: AfterSalesStateMachineService,
  ) {}

  @Post()
  @ApiOperation({ summary: '创建售后申请' })
  @ApiResponse({ status: 201, description: '创建成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '参数错误' })
  async createAfterSales(
    @Body() dto: CreateAfterSalesDto,
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.createAfterSales(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取售后申请详情' })
  @ApiParam({ name: 'id', description: '售后申请ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: AfterSalesRequest })
  @ApiResponse({ status: 404, description: '申请不存在' })
  async getRequest(@Param('id') id: string): Promise<AfterSalesRequest> {
    return this.afterSalesService.getRequestById(id);
  }

  @Get()
  @ApiOperation({ summary: '获取售后申请列表' })
  @ApiResponse({ status: 200, description: '获取成功', type: [AfterSalesRequest] })
  async getRequestList(
    @Query() query: AfterSalesQueryDto,
  ): Promise<ResponseDto<{ list: AfterSalesRequest[]; total: number; page: number; pageSize: number }>> {
    return this.afterSalesService.getRequestList(query);
  }

  @Get('employee/:employeeId')
  @ApiOperation({ summary: '获取员工的售后申请列表' })
  @ApiParam({ name: 'employeeId', description: '员工ID' })
  @ApiQuery({ name: 'status', description: '售后状态', required: false, enum: AfterSalesStatus })
  @ApiQuery({ name: 'page', description: '页码', required: false })
  @ApiQuery({ name: 'pageSize', description: '每页条数', required: false })
  @ApiResponse({ status: 200, description: '获取成功', type: [AfterSalesRequest] })
  async getEmployeeRequests(
    @Param('employeeId') employeeId: string,
    @Query('status') status?: AfterSalesStatus,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
  ): Promise<ResponseDto<{ list: AfterSalesRequest[]; total: number; page: number; pageSize: number }>> {
    return this.afterSalesService.getEmployeeRequests(employeeId, page, pageSize, status);
  }

  @Post('process')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '开始处理售后申请' })
  @ApiResponse({ status: 200, description: '处理成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async processRequest(
    @Body() body: { requestId: string; operatorId: string; operatorName: string },
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.processRequest(
      body.requestId,
      body.operatorId,
      body.operatorName,
    );
  }

  @Post('approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '审批通过售后申请' })
  @ApiResponse({ status: 200, description: '审批成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async approveRequest(
    @Body() dto: ApproveAfterSalesDto,
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.approveRequest(dto);
  }

  @Post('reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '驳回售后申请' })
  @ApiResponse({ status: 200, description: '驳回成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async rejectRequest(
    @Body() dto: RejectAfterSalesDto,
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.rejectRequest(dto);
  }

  @Post('refund/process')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '开始退款' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许或类型不支持' })
  async processRefund(
    @Body() dto: ProcessRefundDto,
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.processRefund(dto);
  }

  @Post('refund/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '完成退款' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async completeRefund(
    @Body() dto: CompleteRefundDto,
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.completeRefund(dto);
  }

  @Post('exchange/process')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '开始换货' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许或类型不支持' })
  async processExchange(
    @Body() body: { requestId: string; operatorId: string; operatorName: string },
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.processExchange(
      body.requestId,
      body.operatorId,
      body.operatorName,
    );
  }

  @Post('exchange/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '完成换货' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async completeExchange(
    @Body() body: { requestId: string; operatorId: string; operatorName: string },
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.completeExchange(
      body.requestId,
      body.operatorId,
      body.operatorName,
    );
  }

  @Post('reissue/shipment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '创建补发/换货发货单' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许或类型不支持' })
  async reissueShipment(
    @Body() dto: ReissueShipmentDto,
  ): Promise<AfterSalesRequest> {
    return this.returnExchangeService.reissueShipment(dto);
  }

  @Post('return/shipment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '创建退货物流' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许或类型不支持' })
  async createReturnShipment(
    @Body() dto: CreateReturnShipmentDto,
  ): Promise<AfterSalesRequest> {
    return this.returnExchangeService.createReturnShipment(dto);
  }

  @Post('return/receive')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '签收退货' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async receiveReturn(
    @Body() dto: ReceiveReturnDto,
  ): Promise<AfterSalesRequest> {
    return this.returnExchangeService.receiveReturn(dto);
  }

  @Post('return/inspect')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '验货' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许或验货未通过' })
  async inspectReturn(
    @Body() body: {
      requestId: string;
      inspectionPassed: boolean;
      inspectionRemark: string;
      operatorId: string;
      operatorName: string;
    },
  ): Promise<AfterSalesRequest> {
    return this.returnExchangeService.inspectReturn(
      body.requestId,
      body.inspectionPassed,
      body.inspectionRemark,
      body.operatorId,
      body.operatorName,
    );
  }

  @Post('exchange/confirm-received')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '确认换货商品已签收' })
  @ApiResponse({ status: 200, description: '操作成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async confirmExchangeReceived(
    @Body() body: { requestId: string; operatorId: string; operatorName: string },
  ): Promise<AfterSalesRequest> {
    return this.returnExchangeService.confirmExchangeReceived(
      body.requestId,
      body.operatorId,
      body.operatorName,
    );
  }

  @Post('close')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '关闭售后申请' })
  @ApiResponse({ status: 200, description: '关闭成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async closeRequest(
    @Body() dto: CloseAfterSalesDto,
  ): Promise<AfterSalesRequest> {
    return this.afterSalesService.closeRequest(dto);
  }

  @Get(':id/actions')
  @ApiOperation({ summary: '获取当前状态可执行的操作' })
  @ApiParam({ name: 'id', description: '售后申请ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getAvailableActions(@Param('id') id: string): Promise<any[]> {
    return this.afterSalesService.getAvailableActions(id);
  }

  @Get('status/:status/transitions')
  @ApiOperation({ summary: '获取状态可转换的目标状态' })
  @ApiParam({ name: 'status', description: '当前状态', enum: AfterSalesStatus })
  @ApiResponse({ status: 200, description: '获取成功', type: [String] })
  async getAvailableTransitions(
    @Param('status') status: AfterSalesStatus,
  ): Promise<AfterSalesStatus[]> {
    return this.afterSalesService.getAvailableTransitions(status);
  }

  @Post('validate-transition')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '验证状态转换是否合法' })
  @ApiResponse({ status: 200, description: '验证结果' })
  async validateTransition(
    @Body() body: {
      currentStatus: AfterSalesStatus;
      action: string;
      afterSalesType: AfterSalesType;
    },
  ): Promise<{ valid: boolean; targetStatus?: AfterSalesStatus; message?: string }> {
    return this.stateMachineService.validateWorkflow(
      body.currentStatus,
      body.action,
      body.afterSalesType,
    );
  }

  @Get('statistics/summary')
  @ApiOperation({ summary: '获取售后统计数据' })
  @ApiQuery({ name: 'enterpriseId', description: '企业ID', required: false })
  @ApiQuery({ name: 'startDate', description: '开始日期', required: false })
  @ApiQuery({ name: 'endDate', description: '结束日期', required: false })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getStatistics(
    @Query('enterpriseId') enterpriseId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<{
    total: number;
    pending: number;
    processing: number;
    approved: number;
    rejected: number;
    completed: number;
    closed: number;
    totalRefundAmount: number;
  }> {
    return this.afterSalesService.getStatistics(enterpriseId, startDate, endDate);
  }

  @Get(':id/return-tracking')
  @ApiOperation({ summary: '获取退货物流信息' })
  @ApiParam({ name: 'id', description: '售后申请ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getReturnTracking(@Param('id') requestId: string): Promise<any> {
    return this.returnExchangeService.getReturnTracking(requestId);
  }

  @Get(':id/exchange-shipment')
  @ApiOperation({ summary: '获取换货/补发货运信息' })
  @ApiParam({ name: 'id', description: '售后申请ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getExchangeShipment(@Param('id') requestId: string): Promise<any> {
    return this.returnExchangeService.getExchangeShipment(requestId);
  }
}
