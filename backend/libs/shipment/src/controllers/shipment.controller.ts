import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ShipmentService } from '../services/shipment.service';
import { CreateShipmentDto, UpdateShipmentDto, CreateBatchDto, UpdateBatchStatusDto, ShipmentQueryDto } from '../dto';
import { Shipment, ShipmentBatch } from '../entities';
import { ShipmentStatus } from '../enums';
import { IShipmentProgress, IProgressAggregationResult } from '../interfaces';
import { IPaginationResult, IResponse, ResponseDto, AuthGuard, RolesGuard } from '@giftbox/common';

@ApiTags('发货管理')
@Controller('api/shipments')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class ShipmentController {
  constructor(private readonly shipmentService: ShipmentService) {}

  @Post()
  @ApiOperation({ summary: '创建发货单' })
  @ApiResponse({ status: 201, description: '创建成功', type: Shipment })
  async create(@Body() dto: CreateShipmentDto): Promise<IResponse<Shipment>> {
    const data = await this.shipmentService.createShipment(dto);
    return ResponseDto.success(data);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取发货单详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: Shipment })
  async getById(@Param('id') id: string): Promise<IResponse<Shipment>> {
    const data = await this.shipmentService.getShipmentById(id);
    return ResponseDto.success(data);
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: '根据订单ID获取发货单' })
  @ApiResponse({ status: 200, description: '查询成功', type: Shipment })
  async getByOrderId(@Param('orderId') orderId: string): Promise<IResponse<Shipment>> {
    const data = await this.shipmentService.getShipmentByOrderId(orderId);
    return ResponseDto.success(data);
  }

  @Get()
  @ApiOperation({ summary: '分页查询发货单' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async query(@Query() query: ShipmentQueryDto): Promise<IResponse<IPaginationResult<Shipment>>> {
    const data = await this.shipmentService.queryShipments(query);
    return ResponseDto.success(data);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新发货单' })
  @ApiResponse({ status: 200, description: '更新成功', type: Shipment })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateShipmentDto,
  ): Promise<IResponse<Shipment>> {
    const data = await this.shipmentService.updateShipment(id, dto);
    return ResponseDto.success(data);
  }

  @Put(':id/status/:status')
  @ApiOperation({ summary: '更新发货单状态' })
  @ApiResponse({ status: 200, description: '更新成功', type: Shipment })
  async updateStatus(
    @Param('id') id: string,
    @Param('status') status: ShipmentStatus,
  ): Promise<IResponse<Shipment>> {
    const data = await this.shipmentService.updateShipmentStatus(id, status);
    return ResponseDto.success(data);
  }

  @Get(':id/progress')
  @ApiOperation({ summary: '获取发货进度' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getProgress(@Param('id') id: string): Promise<IResponse<IShipmentProgress>> {
    const data = await this.shipmentService.getShipmentProgress(id);
    return ResponseDto.success(data);
  }

  @Post(':id/recalculate-progress')
  @ApiOperation({ summary: '重新计算发货进度' })
  @ApiResponse({ status: 200, description: '计算成功', type: Shipment })
  async recalculateProgress(@Param('id') id: string): Promise<IResponse<Shipment>> {
    const data = await this.shipmentService.recalculateShipmentProgress(id);
    return ResponseDto.success(data);
  }

  @Get('aggregation/progress')
  @ApiOperation({ summary: '获取发货进度统计' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getProgressAggregation(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<IResponse<IProgressAggregationResult>> {
    const data = await this.shipmentService.getProgressAggregation(startDate, endDate);
    return ResponseDto.success(data);
  }

  @Post('batches')
  @ApiOperation({ summary: '添加分批发货批次' })
  @ApiResponse({ status: 201, description: '创建成功', type: ShipmentBatch })
  async addBatch(@Body() dto: CreateBatchDto): Promise<IResponse<ShipmentBatch>> {
    const data = await this.shipmentService.addBatch(dto);
    return ResponseDto.success(data);
  }

  @Put('batches/:batchId/status')
  @ApiOperation({ summary: '更新批次状态' })
  @ApiResponse({ status: 200, description: '更新成功', type: ShipmentBatch })
  async updateBatchStatus(
    @Param('batchId') batchId: string,
    @Body() dto: UpdateBatchStatusDto,
  ): Promise<IResponse<ShipmentBatch>> {
    const data = await this.shipmentService.updateBatchStatus(batchId, dto);
    return ResponseDto.success(data);
  }
}
