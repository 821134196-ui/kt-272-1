import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SupplierService } from '../services/supplier.service';
import {
  CreateSupplierDto,
  UpdateSupplierDto,
  CreateSupplierItemDto,
  UpdateSupplierItemDto,
  SupplierQueryDto,
  SupplierItemQueryDto,
} from '../dto';
import { Supplier, SupplierItem } from '../entities';
import { SupplierStatus } from '../enums';
import { ISupplierPerformance } from '../interfaces';
import { IPaginationResult, IResponse, ResponseDto, AuthGuard, RolesGuard } from '@giftbox/common';

@ApiTags('供应商管理')
@Controller('api/suppliers')
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) {}

  @Post()
  @ApiOperation({ summary: '创建供应商' })
  @ApiResponse({ status: 201, description: '创建成功', type: Supplier })
  async create(@Body() dto: CreateSupplierDto): Promise<IResponse<Supplier>> {
    const data = await this.supplierService.createSupplier(dto);
    return ResponseDto.success(data);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取供应商详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: Supplier })
  async getById(@Param('id') id: string): Promise<IResponse<Supplier>> {
    const data = await this.supplierService.getSupplierById(id);
    return ResponseDto.success(data);
  }

  @Get('code/:code')
  @ApiOperation({ summary: '根据编码获取供应商' })
  @ApiResponse({ status: 200, description: '查询成功', type: Supplier })
  async getByCode(@Param('code') code: string): Promise<IResponse<Supplier>> {
    const data = await this.supplierService.getSupplierByCode(code);
    return ResponseDto.success(data);
  }

  @Get()
  @ApiOperation({ summary: '分页查询供应商' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async query(@Query() query: SupplierQueryDto): Promise<IResponse<IPaginationResult<Supplier>>> {
    const data = await this.supplierService.querySuppliers(query);
    return ResponseDto.success(data);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新供应商' })
  @ApiResponse({ status: 200, description: '更新成功', type: Supplier })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateSupplierDto,
  ): Promise<IResponse<Supplier>> {
    const data = await this.supplierService.updateSupplier(id, dto);
    return ResponseDto.success(data);
  }

  @Put(':id/status/:status')
  @ApiOperation({ summary: '更新供应商状态' })
  @ApiResponse({ status: 200, description: '更新成功', type: Supplier })
  async updateStatus(
    @Param('id') id: string,
    @Param('status') status: SupplierStatus,
  ): Promise<IResponse<Supplier>> {
    const data = await this.supplierService.updateSupplierStatus(id, status);
    return ResponseDto.success(data);
  }

  @Get(':id/performance')
  @ApiOperation({ summary: '获取供应商绩效' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getPerformance(@Param('id') id: string): Promise<IResponse<ISupplierPerformance>> {
    const data = await this.supplierService.getSupplierPerformance(id);
    return ResponseDto.success(data);
  }

  @Post('items')
  @ApiOperation({ summary: '添加供应商商品' })
  @ApiResponse({ status: 201, description: '添加成功', type: SupplierItem })
  async addItem(@Body() dto: CreateSupplierItemDto): Promise<IResponse<SupplierItem>> {
    const data = await this.supplierService.addSupplierItem(dto);
    return ResponseDto.success(data);
  }

  @Put('items/:id')
  @ApiOperation({ summary: '更新供应商商品' })
  @ApiResponse({ status: 200, description: '更新成功', type: SupplierItem })
  async updateItem(
    @Param('id') id: string,
    @Body() dto: UpdateSupplierItemDto,
  ): Promise<IResponse<SupplierItem>> {
    const data = await this.supplierService.updateSupplierItem(id, dto);
    return ResponseDto.success(data);
  }

  @Get('items/query')
  @ApiOperation({ summary: '分页查询供应商商品' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async queryItems(@Query() query: SupplierItemQueryDto): Promise<IResponse<IPaginationResult<SupplierItem>>> {
    const data = await this.supplierService.getSupplierItems(query);
    return ResponseDto.success(data);
  }

  @Get('items/:id')
  @ApiOperation({ summary: '获取商品详情' })
  @ApiResponse({ status: 200, description: '查询成功', type: SupplierItem })
  async getItemById(@Param('id') id: string): Promise<IResponse<SupplierItem>> {
    const data = await this.supplierService.getItemById(id);
    return ResponseDto.success(data);
  }

  @Put('items/:id/stock')
  @ApiOperation({ summary: '更新商品库存' })
  @ApiResponse({ status: 200, description: '更新成功', type: SupplierItem })
  async updateItemStock(
    @Param('id') id: string,
    @Body('quantity') quantity: number,
  ): Promise<IResponse<SupplierItem>> {
    const data = await this.supplierService.updateItemStock(id, quantity);
    return ResponseDto.success(data);
  }

  @Get('items/low-stock')
  @ApiOperation({ summary: '获取低库存商品' })
  @ApiResponse({ status: 200, description: '查询成功', type: [SupplierItem] })
  async getLowStockItems(
    @Query('supplierId') supplierId?: string,
  ): Promise<IResponse<SupplierItem[]>> {
    const data = await this.supplierService.getLowStockItems(supplierId);
    return ResponseDto.success(data);
  }

  @Get('items/find/:itemId')
  @ApiOperation({ summary: '查找可供应指定商品的供应商' })
  @ApiResponse({ status: 200, description: '查询成功', type: [SupplierItem] })
  async findSuppliersForItem(
    @Param('itemId') itemId: string,
    @Query('quantity') quantity: number,
  ): Promise<IResponse<SupplierItem[]>> {
    const data = await this.supplierService.findSuppliersForItem(itemId, quantity);
    return ResponseDto.success(data);
  }
}
