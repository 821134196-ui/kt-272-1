import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StockReplacementService } from '../services/stock-replacement.service';
import { CreateReplacementDto, ApproveReplacementDto, ShipmentQueryDto } from '../dto';
import { StockReplacement } from '../entities';
import { IReplacementRecommendationResult, IReplacementApprovalData } from '../interfaces';
import { IResponse, ResponseDto, IPaginationResult, AuthGuard, RolesGuard } from '@giftbox/common';

@ApiTags('缺货替换管理')
@Controller('api/stock-replacements')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class StockReplacementController {
  constructor(private readonly replacementService: StockReplacementService) {}

  @Post()
  @ApiOperation({ summary: '创建缺货替换申请' })
  @ApiResponse({ status: 201, description: '创建成功', type: StockReplacement })
  async create(@Body() dto: CreateReplacementDto): Promise<IResponse<StockReplacement>> {
    const data = await this.replacementService.createReplacement(dto);
    return ResponseDto.success(data);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取缺货替换详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: StockReplacement })
  async getById(@Param('id') id: string): Promise<IResponse<StockReplacement>> {
    const data = await this.replacementService.getReplacementById(id);
    return ResponseDto.success(data);
  }

  @Get('shipment/:shipmentId')
  @ApiOperation({ summary: '获取发货单的缺货替换记录' })
  @ApiResponse({ status: 200, description: '查询成功', type: [StockReplacement] })
  async getByShipmentId(@Param('shipmentId') shipmentId: string): Promise<IResponse<StockReplacement[]>> {
    const data = await this.replacementService.getReplacementsByShipmentId(shipmentId);
    return ResponseDto.success(data);
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: '获取订单的缺货替换记录' })
  @ApiResponse({ status: 200, description: '查询成功', type: [StockReplacement] })
  async getByOrderId(@Param('orderId') orderId: string): Promise<IResponse<StockReplacement[]>> {
    const data = await this.replacementService.getReplacementsByOrderId(orderId);
    return ResponseDto.success(data);
  }

  @Get()
  @ApiOperation({ summary: '分页查询缺货替换记录' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async query(@Query() query: ShipmentQueryDto): Promise<IResponse<IPaginationResult<StockReplacement>>> {
    const data = await this.replacementService.queryReplacements(query);
    return ResponseDto.success(data);
  }

  @Get('recommendations/:itemId')
  @ApiOperation({ summary: '获取替换商品推荐' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getRecommendations(
    @Param('itemId') itemId: string,
    @Query('sku') sku: string,
  ): Promise<IResponse<IReplacementRecommendationResult>> {
    const data = await this.replacementService.getReplacementRecommendations(itemId, sku);
    return ResponseDto.success(data);
  }

  @Put(':id/approve')
  @ApiOperation({ summary: '审批缺货替换申请' })
  @ApiResponse({ status: 200, description: '审批成功', type: StockReplacement })
  async approve(
    @Param('id') id: string,
    @Body() dto: ApproveReplacementDto,
  ): Promise<IResponse<StockReplacement>> {
    const data = await this.replacementService.approveReplacement(id, dto);
    return ResponseDto.success(data);
  }

  @Put(':id/complete')
  @ApiOperation({ summary: '标记缺货替换完成' })
  @ApiResponse({ status: 200, description: '操作成功', type: StockReplacement })
  async complete(@Param('id') id: string): Promise<IResponse<StockReplacement>> {
    const data = await this.replacementService.completeReplacement(id);
    return ResponseDto.success(data);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: '取消缺货替换申请' })
  @ApiResponse({ status: 200, description: '操作成功', type: StockReplacement })
  async cancel(@Param('id') id: string): Promise<IResponse<StockReplacement>> {
    const data = await this.replacementService.cancelReplacement(id);
    return ResponseDto.success(data);
  }

  @Get(':id/approval-data')
  @ApiOperation({ summary: '获取审批数据' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getApprovalData(@Param('id') id: string): Promise<IResponse<IReplacementApprovalData>> {
    const data = await this.replacementService.getApprovalData(id);
    return ResponseDto.success(data);
  }

  @Get('pending/approvals')
  @ApiOperation({ summary: '获取待审批的缺货替换申请' })
  @ApiResponse({ status: 200, description: '查询成功', type: [StockReplacement] })
  async getPendingApprovals(): Promise<IResponse<StockReplacement[]>> {
    const data = await this.replacementService.getPendingApprovals();
    return ResponseDto.success(data);
  }
}
