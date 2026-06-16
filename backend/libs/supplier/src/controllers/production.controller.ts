import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProductionService } from '../services/production.service';
import {
  CreateProductionPlanDto,
  UpdateProductionPlanDto,
  UpdateDeliveryDto,
  ProductionPlanQueryDto,
  AcceptOrderDto,
  ShipOrderDto,
} from '../dto';
import { ProductionPlan } from '../entities';
import { ISupplierOrderProgress, IProductionPlanStats } from '../interfaces';
import { IPaginationResult, IResponse, ResponseDto, AuthGuard, RolesGuard } from '@giftbox/common';

@ApiTags('生产计划管理')
@Controller('api/production-plans')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class ProductionController {
  constructor(private readonly productionService: ProductionService) {}

  @Post()
  @ApiOperation({ summary: '创建生产计划' })
  @ApiResponse({ status: 201, description: '创建成功', type: ProductionPlan })
  async create(@Body() dto: CreateProductionPlanDto): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.createProductionPlan(dto);
    return ResponseDto.success(data);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取生产计划详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: ProductionPlan })
  async getById(@Param('id') id: string): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.getProductionPlanById(id);
    return ResponseDto.success(data);
  }

  @Get('plan-no/:planNo')
  @ApiOperation({ summary: '根据编号获取生产计划' })
  @ApiResponse({ status: 200, description: '查询成功', type: ProductionPlan })
  async getByPlanNo(@Param('planNo') planNo: string): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.getProductionPlanByPlanNo(planNo);
    return ResponseDto.success(data);
  }

  @Get()
  @ApiOperation({ summary: '分页查询生产计划' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async query(@Query() query: ProductionPlanQueryDto): Promise<IResponse<IPaginationResult<ProductionPlan>>> {
    const data = await this.productionService.queryProductionPlans(query);
    return ResponseDto.success(data);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新生产计划' })
  @ApiResponse({ status: 200, description: '更新成功', type: ProductionPlan })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductionPlanDto,
  ): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.updateProductionPlan(id, dto);
    return ResponseDto.success(data);
  }

  @Post('accept')
  @ApiOperation({ summary: '供应商接单' })
  @ApiResponse({ status: 200, description: '操作成功', type: ProductionPlan })
  async acceptOrder(@Body() dto: AcceptOrderDto): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.acceptOrder(dto);
    return ResponseDto.success(data);
  }

  @Post(':id/reject')
  @ApiOperation({ summary: '供应商拒单' })
  @ApiResponse({ status: 200, description: '操作成功', type: ProductionPlan })
  async rejectOrder(
    @Param('id') id: string,
    @Body('reason') reason: string,
  ): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.rejectOrder(id, reason);
    return ResponseDto.success(data);
  }

  @Post(':id/start-stocking')
  @ApiOperation({ summary: '开始备货' })
  @ApiResponse({ status: 200, description: '操作成功', type: ProductionPlan })
  async startStocking(@Param('id') id: string): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.startStocking(id);
    return ResponseDto.success(data);
  }

  @Post('ship')
  @ApiOperation({ summary: '供应商发货' })
  @ApiResponse({ status: 200, description: '操作成功', type: ProductionPlan })
  async shipOrder(@Body() dto: ShipOrderDto): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.shipOrder(dto);
    return ResponseDto.success(data);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: '完成订单' })
  @ApiResponse({ status: 200, description: '操作成功', type: ProductionPlan })
  async completeOrder(@Param('id') id: string): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.completeOrder(id);
    return ResponseDto.success(data);
  }

  @Post('delivery')
  @ApiOperation({ summary: '更新交付进度' })
  @ApiResponse({ status: 200, description: '更新成功', type: ProductionPlan })
  async updateDelivery(@Body() dto: UpdateDeliveryDto): Promise<IResponse<ProductionPlan>> {
    const data = await this.productionService.updateDelivery(dto);
    return ResponseDto.success(data);
  }

  @Get(':id/progress')
  @ApiOperation({ summary: '获取订单进度' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getProgress(@Param('id') id: string): Promise<IResponse<ISupplierOrderProgress>> {
    const data = await this.productionService.getOrderProgress(id);
    return ResponseDto.success(data);
  }

  @Get('stats/summary')
  @ApiOperation({ summary: '获取生产计划统计' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getStats(
    @Query('supplierId') supplierId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<IResponse<IProductionPlanStats>> {
    const data = await this.productionService.getProductionPlanStats(supplierId, startDate, endDate);
    return ResponseDto.success(data);
  }

  @Get('supplier/:supplierId')
  @ApiOperation({ summary: '获取供应商的生产计划' })
  @ApiResponse({ status: 200, description: '查询成功', type: [ProductionPlan] })
  async getBySupplier(@Param('supplierId') supplierId: string): Promise<IResponse<ProductionPlan[]>> {
    const data = await this.productionService.getPlansBySupplier(supplierId);
    return ResponseDto.success(data);
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: '获取订单的生产计划' })
  @ApiResponse({ status: 200, description: '查询成功', type: [ProductionPlan] })
  async getByOrder(@Param('orderId') orderId: string): Promise<IResponse<ProductionPlan[]>> {
    const data = await this.productionService.getPlansByOrder(orderId);
    return ResponseDto.success(data);
  }
}
