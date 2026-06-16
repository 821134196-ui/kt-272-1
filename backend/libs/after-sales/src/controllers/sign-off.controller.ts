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
import { AuthGuard, ResponseDto } from '@giftbox/common';
import { SignOffService } from '../services/sign-off.service';
import { AfterSalesService } from '../services/after-sales.service';
import { CreateSignOffDto, SignOffQueryDto, CreateAfterSalesDto } from '../dto';
import { SignOff } from '../entities/sign-off.entity';
import { AfterSalesRequest } from '../entities/after-sales-request.entity';

@ApiTags('员工端-签收管理')
@Controller('employee/sign-offs')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class SignOffController {
  constructor(
    private readonly signOffService: SignOffService,
    private readonly afterSalesService: AfterSalesService,
  ) {}

  @Post()
  @ApiOperation({ summary: '确认签收' })
  @ApiResponse({ status: 201, description: '签收成功', type: SignOff })
  @ApiResponse({ status: 400, description: '参数错误或已签收' })
  async createSignOff(@Body() dto: CreateSignOffDto): Promise<SignOff> {
    return this.signOffService.createSignOff(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取签收记录详情' })
  @ApiParam({ name: 'id', description: '签收记录ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: SignOff })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async getSignOff(@Param('id') id: string): Promise<SignOff> {
    return this.signOffService.getSignOffById(id);
  }

  @Get('shipment/:shipmentId/:employeeId')
  @ApiOperation({ summary: '根据发货单获取签收记录' })
  @ApiParam({ name: 'shipmentId', description: '发货单ID' })
  @ApiParam({ name: 'employeeId', description: '员工ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: SignOff })
  async getSignOffByShipment(
    @Param('shipmentId') shipmentId: string,
    @Param('employeeId') employeeId: string,
  ): Promise<SignOff | null> {
    return this.signOffService.getSignOffByShipment(shipmentId, employeeId);
  }

  @Get()
  @ApiOperation({ summary: '获取签收记录列表' })
  @ApiResponse({ status: 200, description: '获取成功', type: [SignOff] })
  async getSignOffList(
    @Query() query: SignOffQueryDto,
  ): Promise<ResponseDto<{ list: SignOff[]; total: number; page: number; pageSize: number }>> {
    return this.signOffService.getSignOffList(query);
  }

  @Get('employee/:employeeId')
  @ApiOperation({ summary: '获取员工的签收记录列表' })
  @ApiParam({ name: 'employeeId', description: '员工ID' })
  @ApiQuery({ name: 'page', description: '页码', required: false })
  @ApiQuery({ name: 'pageSize', description: '每页条数', required: false })
  @ApiResponse({ status: 200, description: '获取成功', type: [SignOff] })
  async getEmployeeSignOffList(
    @Param('employeeId') employeeId: string,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
  ): Promise<ResponseDto<{ list: SignOff[]; total: number; page: number; pageSize: number }>> {
    return this.signOffService.getEmployeeSignOffList(employeeId, page, pageSize);
  }

  @Post(':signOffId/after-sales')
  @ApiOperation({ summary: '从签收记录发起售后申请' })
  @ApiParam({ name: 'signOffId', description: '签收记录ID' })
  @ApiResponse({ status: 201, description: '申请成功', type: AfterSalesRequest })
  @ApiResponse({ status: 400, description: '参数错误' })
  async createAfterSalesFromSignOff(
    @Param('signOffId') signOffId: string,
    @Body() dto: CreateAfterSalesDto,
  ): Promise<AfterSalesRequest> {
    const signOff = await this.signOffService.getSignOffById(signOffId);
    return this.afterSalesService.createAfterSales({
      ...dto,
      signOffId,
      shipmentId: signOff.shipmentId,
    });
  }

  @Get('employee/:employeeId/statistics')
  @ApiOperation({ summary: '获取员工签收统计' })
  @ApiParam({ name: 'employeeId', description: '员工ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getEmployeeStatistics(
    @Param('employeeId') employeeId: string,
  ): Promise<{
    total: number;
    normal: number;
    damaged: number;
    rejected: number;
    withAfterSales: number;
  }> {
    return this.signOffService.getStatistics(employeeId);
  }
}
