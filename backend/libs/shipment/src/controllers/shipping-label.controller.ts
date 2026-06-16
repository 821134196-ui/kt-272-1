import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ShippingLabelService } from '../services/shipping-label.service';
import { GenerateLabelsDto } from '../dto';
import { ShippingLabel } from '../entities';
import { IBatchLabelGenerationResult } from '../interfaces';
import { IResponse, ResponseDto, AuthGuard, RolesGuard } from '@giftbox/common';
import { ShippingLabelFormat } from '../enums';

@ApiTags('物流单管理')
@Controller('api/shipping-labels')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class ShippingLabelController {
  constructor(private readonly labelService: ShippingLabelService) {}

  @Post('generate')
  @ApiOperation({ summary: '批量生成物流单' })
  @ApiResponse({ status: 200, description: '生成成功' })
  async generateLabels(@Body() dto: GenerateLabelsDto): Promise<IResponse<IBatchLabelGenerationResult>> {
    const data = await this.labelService.generateBatchLabels(dto);
    return ResponseDto.success(data);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取物流单详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: ShippingLabel })
  async getById(@Param('id') id: string): Promise<IResponse<ShippingLabel>> {
    const data = await this.labelService.getLabelById(id);
    return ResponseDto.success(data);
  }

  @Get('batch/:batchId')
  @ApiOperation({ summary: '根据批次ID获取物流单' })
  @ApiResponse({ status: 200, description: '查询成功', type: ShippingLabel })
  async getByBatchId(@Param('batchId') batchId: string): Promise<IResponse<ShippingLabel>> {
    const data = await this.labelService.getLabelByBatchId(batchId);
    return ResponseDto.success(data);
  }

  @Get('tracking/:trackingNumber')
  @ApiOperation({ summary: '根据快递单号获取物流单' })
  @ApiResponse({ status: 200, description: '查询成功', type: ShippingLabel })
  async getByTrackingNumber(@Param('trackingNumber') trackingNumber: string): Promise<IResponse<ShippingLabel>> {
    const data = await this.labelService.getLabelByTrackingNumber(trackingNumber);
    return ResponseDto.success(data);
  }

  @Put(':id/printed')
  @ApiOperation({ summary: '标记物流单已打印' })
  @ApiResponse({ status: 200, description: '标记成功', type: ShippingLabel })
  async markAsPrinted(@Param('id') id: string): Promise<IResponse<ShippingLabel>> {
    const data = await this.labelService.markAsPrinted(id);
    return ResponseDto.success(data);
  }

  @Post(':id/regenerate')
  @ApiOperation({ summary: '重新生成物流单' })
  @ApiResponse({ status: 200, description: '生成成功', type: ShippingLabel })
  async reGenerate(
    @Param('id') id: string,
    @Body('format') format?: ShippingLabelFormat,
  ): Promise<IResponse<ShippingLabel>> {
    const data = await this.labelService.reGenerateLabel(id, format);
    return ResponseDto.success(data);
  }
}
