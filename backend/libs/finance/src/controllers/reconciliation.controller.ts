import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard, RolesGuard, ResponseDto, IResponse } from '@giftbox/common';
import { ReconciliationService } from '../services/reconciliation.service';
import { Reconciliation } from '../entities/reconciliation.entity';
import { ReconciliationStatus } from '../enums';
import {
  CreateReconciliationDto,
  UpdateReconciliationDto,
  ReconciliationQueryDto,
} from '../dto';
import { IDifferenceResolution } from '../interfaces';

@ApiTags('财务-对账管理')
@Controller('finance/reconciliations')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class ReconciliationController {
  constructor(private readonly reconciliationService: ReconciliationService) {}

  @Post()
  @ApiOperation({ summary: '创建对账记录' })
  @ApiResponse({ status: 201, description: '创建成功', type: Reconciliation })
  async createReconciliation(
    @Body() dto: CreateReconciliationDto,
  ): Promise<IResponse<Reconciliation>> {
    const result = await this.reconciliationService.createReconciliation(dto);
    return new ResponseDto(result, HttpStatus.CREATED);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取对账详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: Reconciliation })
  async getReconciliationById(
    @Param('id') id: string,
  ): Promise<IResponse<Reconciliation>> {
    const result = await this.reconciliationService.getReconciliationById(id);
    return new ResponseDto(result);
  }

  @Get('no/:reconciliationNo')
  @ApiOperation({ summary: '根据对账编号获取详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: Reconciliation })
  async getReconciliationByNo(
    @Param('reconciliationNo') reconciliationNo: string,
  ): Promise<IResponse<Reconciliation>> {
    const result = await this.reconciliationService.getReconciliationByNo(
      reconciliationNo,
    );
    return new ResponseDto(result);
  }

  @Get()
  @ApiOperation({ summary: '分页查询对账列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async queryReconciliations(
    @Query() query: ReconciliationQueryDto,
  ): Promise<IResponse<any>> {
    const result = await this.reconciliationService.queryReconciliations(query);
    return new ResponseDto(result);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新对账信息' })
  @ApiResponse({ status: 200, description: '更新成功', type: Reconciliation })
  async updateReconciliation(
    @Param('id') id: string,
    @Body() dto: UpdateReconciliationDto,
  ): Promise<IResponse<Reconciliation>> {
    const result = await this.reconciliationService.updateReconciliation(
      id,
      dto,
    );
    return new ResponseDto(result);
  }

  @Put(':id/status')
  @ApiOperation({ summary: '更新对账状态' })
  @ApiResponse({ status: 200, description: '更新成功', type: Reconciliation })
  async updateReconciliationStatus(
    @Param('id') id: string,
    @Body('status') status: ReconciliationStatus,
  ): Promise<IResponse<Reconciliation>> {
    const result = await this.reconciliationService.updateReconciliationStatus(
      id,
      status,
    );
    return new ResponseDto(result);
  }

  @Post(':id/match')
  @ApiOperation({ summary: '开始对账匹配' })
  @ApiResponse({ status: 200, description: '匹配完成', type: Reconciliation })
  async startMatching(
    @Param('id') id: string,
  ): Promise<IResponse<Reconciliation>> {
    const result = await this.reconciliationService.startMatching(id);
    return new ResponseDto(result);
  }

  @Post(':id/resolve')
  @ApiOperation({ summary: '解决对账差异' })
  @ApiResponse({ status: 200, description: '解决成功', type: Reconciliation })
  async resolveDifference(
    @Param('id') id: string,
    @Body() resolution: IDifferenceResolution,
  ): Promise<IResponse<Reconciliation>> {
    const result = await this.reconciliationService.resolveDifference(
      id,
      resolution,
    );
    return new ResponseDto(result);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: '完成对账' })
  @ApiResponse({ status: 200, description: '完成成功', type: Reconciliation })
  async completeReconciliation(
    @Param('id') id: string,
    @Body('reconcilerId') reconcilerId: string,
  ): Promise<IResponse<Reconciliation>> {
    const result = await this.reconciliationService.completeReconciliation(
      id,
      reconcilerId,
    );
    return new ResponseDto(result);
  }

  @Get(':id/summary')
  @ApiOperation({ summary: '获取对账汇总信息' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getReconciliationSummary(
    @Param('id') id: string,
  ): Promise<IResponse<any>> {
    const result = await this.reconciliationService.getReconciliationSummary(id);
    return new ResponseDto(result);
  }
}
