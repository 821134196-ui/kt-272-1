import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TrackingService } from '../services/tracking.service';
import { TrackingQueryDto } from '../dto';
import { Tracking } from '../entities';
import { ITrackingApiRequest, ITrackingApiResponse, ITrackingSubscribeRequest, ITrackingSubscribeResponse, ITrackingEvent } from '../interfaces';
import { IResponse, ResponseDto, IPaginationResult, AuthGuard, RolesGuard } from '@giftbox/common';

@ApiTags('物流跟踪')
@Controller('api/tracking')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post('query')
  @ApiOperation({ summary: '查询物流信息' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async query(@Body() request: ITrackingApiRequest): Promise<IResponse<ITrackingApiResponse>> {
    const data = await this.trackingService.queryTracking(request);
    return ResponseDto.success(data);
  }

  @Post('subscribe')
  @ApiOperation({ summary: '订阅物流跟踪' })
  @ApiResponse({ status: 200, description: '订阅成功' })
  async subscribe(@Body() request: ITrackingSubscribeRequest): Promise<IResponse<ITrackingSubscribeResponse>> {
    const data = await this.trackingService.subscribeTracking(request);
    return ResponseDto.success(data);
  }

  @Post('webhook')
  @ApiOperation({ summary: '物流跟踪回调（第三方调用）' })
  @ApiResponse({ status: 200, description: '处理成功' })
  async handleWebhook(@Body() payload: any): Promise<IResponse<void>> {
    await this.trackingService.handleTrackingWebhook(payload);
    return ResponseDto.success();
  }

  @Get()
  @ApiOperation({ summary: '分页查询物流跟踪记录' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getRecords(@Query() query: TrackingQueryDto): Promise<IResponse<IPaginationResult<Tracking>>> {
    const data = await this.trackingService.getTrackingRecords(query);
    return ResponseDto.success(data);
  }

  @Get('batch/:batchId')
  @ApiOperation({ summary: '获取批次的物流跟踪记录' })
  @ApiResponse({ status: 200, description: '查询成功', type: [Tracking] })
  async getByBatchId(@Param('batchId') batchId: string): Promise<IResponse<Tracking[]>> {
    const data = await this.trackingService.getTrackingByBatchId(batchId);
    return ResponseDto.success(data);
  }

  @Get('number/:trackingNumber')
  @ApiOperation({ summary: '根据快递单号获取物流跟踪记录' })
  @ApiResponse({ status: 200, description: '查询成功', type: [Tracking] })
  async getByTrackingNumber(@Param('trackingNumber') trackingNumber: string): Promise<IResponse<Tracking[]>> {
    const data = await this.trackingService.getTrackingByTrackingNumber(trackingNumber);
    return ResponseDto.success(data);
  }

  @Post('batch/:batchId/manual')
  @ApiOperation({ summary: '手动添加物流跟踪记录' })
  @ApiResponse({ status: 200, description: '添加成功', type: Tracking })
  async addManualRecord(
    @Param('batchId') batchId: string,
    @Body() event: ITrackingEvent,
  ): Promise<IResponse<Tracking>> {
    const data = await this.trackingService.addManualTrackingRecord(batchId, event);
    return ResponseDto.success(data);
  }

  @Post('batch/:batchId/sync')
  @ApiOperation({ summary: '同步批次物流信息' })
  @ApiResponse({ status: 200, description: '同步成功' })
  async syncTracking(@Param('batchId') batchId: string): Promise<IResponse<ITrackingApiResponse>> {
    const data = await this.trackingService.syncTrackingForBatch(batchId);
    return ResponseDto.success(data);
  }
}
