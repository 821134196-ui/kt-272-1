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
import { CostAllocationService } from '../services/cost-allocation.service';
import { CostAllocation } from '../entities/cost-allocation.entity';
import { CostAllocationStatus } from '../enums';
import {
  CreateCostAllocationDto,
  UpdateCostAllocationDto,
  CostAllocationQueryDto,
  CalculateAllocationDto,
  ApproveInvoiceDto,
} from '../dto';
import { ICostAllocationResult, IDepartmentCostSummary } from '../interfaces';

@ApiTags('财务-成本分摊')
@Controller('finance/cost-allocations')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class CostAllocationController {
  constructor(private readonly costAllocationService: CostAllocationService) {}

  @Post()
  @ApiOperation({ summary: '创建成本分摊' })
  @ApiResponse({ status: 201, description: '创建成功', type: CostAllocation })
  async createCostAllocation(
    @Body() dto: CreateCostAllocationDto,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.createCostAllocation(dto);
    return new ResponseDto(result, HttpStatus.CREATED);
  }

  @Post('preview')
  @ApiOperation({ summary: '预览成本分摊结果' })
  @ApiResponse({ status: 200, description: '预览成功' })
  async getPreviewAllocation(
    @Body('createDto') createDto: CreateCostAllocationDto,
    @Body('calculateDto') calculateDto: CalculateAllocationDto,
  ): Promise<IResponse<ICostAllocationResult>> {
    const result = await this.costAllocationService.getPreviewAllocation(
      createDto,
      calculateDto,
    );
    return new ResponseDto(result);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取成本分摊详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: CostAllocation })
  async getCostAllocationById(
    @Param('id') id: string,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.getCostAllocationById(id);
    return new ResponseDto(result);
  }

  @Get('no/:allocationNo')
  @ApiOperation({ summary: '根据分摊编号获取详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: CostAllocation })
  async getCostAllocationByNo(
    @Param('allocationNo') allocationNo: string,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.getCostAllocationByNo(
      allocationNo,
    );
    return new ResponseDto(result);
  }

  @Get()
  @ApiOperation({ summary: '分页查询成本分摊列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async queryCostAllocations(
    @Query() query: CostAllocationQueryDto,
  ): Promise<IResponse<any>> {
    const result = await this.costAllocationService.queryCostAllocations(
      query,
    );
    return new ResponseDto(result);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新成本分摊' })
  @ApiResponse({ status: 200, description: '更新成功', type: CostAllocation })
  async updateCostAllocation(
    @Param('id') id: string,
    @Body() dto: UpdateCostAllocationDto,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.updateCostAllocation(
      id,
      dto,
    );
    return new ResponseDto(result);
  }

  @Put(':id/status')
  @ApiOperation({ summary: '更新分摊状态' })
  @ApiResponse({ status: 200, description: '更新成功', type: CostAllocation })
  async updateCostAllocationStatus(
    @Param('id') id: string,
    @Body('status') status: CostAllocationStatus,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.updateCostAllocation(
      id,
      { status },
    );
    return new ResponseDto(result);
  }

  @Post(':id/calculate')
  @ApiOperation({ summary: '计算成本分摊' })
  @ApiResponse({ status: 200, description: '计算成功' })
  async calculateAllocation(
    @Param('id') id: string,
    @Body() dto: CalculateAllocationDto,
  ): Promise<IResponse<ICostAllocationResult>> {
    const result = await this.costAllocationService.calculateAllocation(
      id,
      dto,
    );
    return new ResponseDto(result);
  }

  @Get(':id/validate')
  @ApiOperation({ summary: '验证成本分摊' })
  @ApiResponse({ status: 200, description: '验证完成' })
  async validateAllocation(
    @Param('id') id: string,
  ): Promise<IResponse<any>> {
    const result = await this.costAllocationService.validateAllocation(id);
    return new ResponseDto(result);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: '提交审批' })
  @ApiResponse({ status: 200, description: '提交成功', type: CostAllocation })
  async submitForApproval(
    @Param('id') id: string,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.submitForApproval(id);
    return new ResponseDto(result);
  }

  @Post(':id/approve')
  @ApiOperation({ summary: '审批成本分摊' })
  @ApiResponse({ status: 200, description: '审批完成', type: CostAllocation })
  async approveAllocation(
    @Param('id') id: string,
    @Body() dto: ApproveInvoiceDto,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.approveAllocation(
      id,
      dto,
    );
    return new ResponseDto(result);
  }

  @Post(':id/execute')
  @ApiOperation({ summary: '执行成本分摊' })
  @ApiResponse({ status: 200, description: '执行成功', type: CostAllocation })
  async executeAllocation(
    @Param('id') id: string,
    @Body('executorId') executorId: string,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.executeAllocation(
      id,
      executorId,
    );
    return new ResponseDto(result);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: '取消成本分摊' })
  @ApiResponse({ status: 200, description: '取消成功', type: CostAllocation })
  async cancelAllocation(
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ): Promise<IResponse<CostAllocation>> {
    const result = await this.costAllocationService.cancelAllocation(
      id,
      reason,
    );
    return new ResponseDto(result);
  }

  @Get('department/summary')
  @ApiOperation({ summary: '获取部门成本汇总' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getDepartmentCostSummary(
    @Query('period') period?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<IResponse<IDepartmentCostSummary[]>> {
    const result = await this.costAllocationService.getDepartmentCostSummary(
      period,
      startDate,
      endDate,
    );
    return new ResponseDto(result);
  }
}
