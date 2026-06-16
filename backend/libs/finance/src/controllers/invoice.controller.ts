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
import { InvoiceService } from '../services/invoice.service';
import { Invoice } from '../entities/invoice.entity';
import { InvoiceStatus } from '../enums';
import {
  CreateInvoiceDto,
  UpdateInvoiceDto,
  InvoiceQueryDto,
  ApproveInvoiceDto,
  IssueInvoiceDto,
} from '../dto';

@ApiTags('财务-发票管理')
@Controller('finance/invoices')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Post()
  @ApiOperation({ summary: '创建发票申请' })
  @ApiResponse({ status: 201, description: '创建成功', type: Invoice })
  async createInvoice(@Body() dto: CreateInvoiceDto): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.createInvoice(dto);
    return new ResponseDto(result, HttpStatus.CREATED);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取发票详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: Invoice })
  async getInvoiceById(@Param('id') id: string): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.getInvoiceById(id);
    return new ResponseDto(result);
  }

  @Get('no/:invoiceNo')
  @ApiOperation({ summary: '根据发票编号获取详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: Invoice })
  async getInvoiceByNo(
    @Param('invoiceNo') invoiceNo: string,
  ): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.getInvoiceByNo(invoiceNo);
    return new ResponseDto(result);
  }

  @Get()
  @ApiOperation({ summary: '分页查询发票列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async queryInvoices(
    @Query() query: InvoiceQueryDto,
  ): Promise<IResponse<any>> {
    const result = await this.invoiceService.queryInvoices(query);
    return new ResponseDto(result);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新发票信息' })
  @ApiResponse({ status: 200, description: '更新成功', type: Invoice })
  async updateInvoice(
    @Param('id') id: string,
    @Body() dto: UpdateInvoiceDto,
  ): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.updateInvoice(id, dto);
    return new ResponseDto(result);
  }

  @Put(':id/status')
  @ApiOperation({ summary: '更新发票状态' })
  @ApiResponse({ status: 200, description: '更新成功', type: Invoice })
  async updateInvoiceStatus(
    @Param('id') id: string,
    @Body('status') status: InvoiceStatus,
  ): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.updateInvoiceStatus(id, status);
    return new ResponseDto(result);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: '提交审批' })
  @ApiResponse({ status: 200, description: '提交成功', type: Invoice })
  async submitForApproval(
    @Param('id') id: string,
  ): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.submitForApproval(id);
    return new ResponseDto(result);
  }

  @Post(':id/approve')
  @ApiOperation({ summary: '审批发票' })
  @ApiResponse({ status: 200, description: '审批完成', type: Invoice })
  async approveInvoice(
    @Param('id') id: string,
    @Body() dto: ApproveInvoiceDto,
  ): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.approveInvoice(id, dto);
    return new ResponseDto(result);
  }

  @Post(':id/issue')
  @ApiOperation({ summary: '开具发票' })
  @ApiResponse({ status: 200, description: '开具成功', type: Invoice })
  async issueInvoice(
    @Param('id') id: string,
    @Body() dto: IssueInvoiceDto,
  ): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.issueInvoice(id, dto);
    return new ResponseDto(result);
  }

  @Post(':id/paid')
  @ApiOperation({ summary: '标记为已付款' })
  @ApiResponse({ status: 200, description: '标记成功', type: Invoice })
  async markAsPaid(
    @Param('id') id: string,
    @Body('paymentMethod') paymentMethod: string,
    @Body('paymentVoucherNo') paymentVoucherNo?: string,
  ): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.markAsPaid(
      id,
      paymentMethod,
      paymentVoucherNo,
    );
    return new ResponseDto(result);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: '取消发票' })
  @ApiResponse({ status: 200, description: '取消成功', type: Invoice })
  async cancelInvoice(
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ): Promise<IResponse<Invoice>> {
    const result = await this.invoiceService.cancelInvoice(id, reason);
    return new ResponseDto(result);
  }

  @Get('statistics/summary')
  @ApiOperation({ summary: '获取发票统计信息' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getInvoiceStatistics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<IResponse<any>> {
    const result = await this.invoiceService.getInvoiceStatistics(
      startDate,
      endDate,
    );
    return new ResponseDto(result);
  }
}
