import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from '../entities/employee.entity';
import { EmployeeAddress, AddressStatus } from '../entities/employee-address.entity';
import { EmployeeQuotaService } from '../services/employee-quota.service';
import { PrivacyService, ViewerRole } from '../services/privacy-service';
import { CreateAddressDto, UpdateAddressDto } from '../dto/create-address.dto';
import { PreviewGiftboxOrderDto, SubmitGiftboxOrderDto } from '../dto/employee-quota.dto';
import { GiftboxOrderPreview } from '../interfaces/import-result.interface';

@ApiTags('Employee - 员工自助')
@ApiBearerAuth()
@Controller('employee/self')
export class EmployeeSelfController {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @InjectRepository(EmployeeAddress)
    private readonly addressRepository: Repository<EmployeeAddress>,
    private readonly employeeQuotaService: EmployeeQuotaService,
    private readonly privacyService: PrivacyService,
  ) {}

  @Get('profile')
  @ApiOperation({ summary: '获取个人信息' })
  async getProfile(
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, enterpriseId },
    });

    if (!employee) {
      throw new Error('员工不存在');
    }

    return this.privacyService.maskEmployee(employee, ViewerRole.EMPLOYEE, employeeId);
  }

  @Get('quota')
  @ApiOperation({ summary: '获取个人额度信息' })
  async getQuota(
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ) {
    return this.employeeQuotaService.getEmployeeQuota(employeeId, enterpriseId);
  }

  @Get('addresses')
  @ApiOperation({ summary: '获取我的地址列表' })
  async getMyAddresses(
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<EmployeeAddress[]> {
    const addresses = await this.addressRepository.find({
      where: { employeeId, enterpriseId },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });

    return this.privacyService.maskAddressList(addresses, ViewerRole.EMPLOYEE, employeeId);
  }

  @Get('addresses/:id')
  @ApiOperation({ summary: '获取地址详情' })
  @ApiParam({ name: 'id', description: '地址ID' })
  async getAddress(
    @Param('id') id: string,
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<EmployeeAddress> {
    const address = await this.addressRepository.findOne({
      where: { id, employeeId, enterpriseId },
    });

    if (!address) {
      throw new Error('地址不存在');
    }

    return this.privacyService.maskAddress(address, ViewerRole.EMPLOYEE, employeeId);
  }

  @Post('addresses')
  @ApiOperation({ summary: '新增收货地址' })
  @ApiResponse({ status: 201, description: '创建成功', type: EmployeeAddress })
  async createAddress(
    @Body() dto: CreateAddressDto,
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<EmployeeAddress> {
    if (dto.employeeId !== employeeId) {
      throw new Error('只能为自己添加地址');
    }

    if (dto.isDefault) {
      await this.addressRepository.update(
        { employeeId, enterpriseId, isDefault: true },
        { isDefault: false },
      );
    }

    const fullAddress = `${dto.province}${dto.city}${dto.district}${dto.detailAddress}`;

    const address = this.addressRepository.create({
      ...dto,
      fullAddress,
      enterpriseId,
      status: AddressStatus.PENDING,
    });

    return this.addressRepository.save(address);
  }

  @Put('addresses/:id')
  @ApiOperation({ summary: '更新地址' })
  @ApiParam({ name: 'id', description: '地址ID' })
  async updateAddress(
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<EmployeeAddress> {
    const address = await this.addressRepository.findOne({
      where: { id, employeeId, enterpriseId },
    });

    if (!address) {
      throw new Error('地址不存在');
    }

    if (dto.isDefault && !address.isDefault) {
      await this.addressRepository.update(
        { employeeId, enterpriseId, isDefault: true },
        { isDefault: false },
      );
    }

    const updatedAddress = this.addressRepository.merge(address, dto);

    if (dto.province || dto.city || dto.district || dto.detailAddress) {
      updatedAddress.fullAddress = `${
        dto.province || address.province
      }${dto.city || address.city}${dto.district || address.district}${
        dto.detailAddress || address.detailAddress
      }`;
    }

    return this.addressRepository.save(updatedAddress);
  }

  @Delete('addresses/:id')
  @ApiOperation({ summary: '删除地址' })
  @ApiParam({ name: 'id', description: '地址ID' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteAddress(
    @Param('id') id: string,
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<void> {
    const address = await this.addressRepository.findOne({
      where: { id, employeeId, enterpriseId },
    });

    if (!address) {
      throw new Error('地址不存在');
    }

    await this.addressRepository.softDelete(id);
  }

  @Post('addresses/:id/default')
  @ApiOperation({ summary: '设置为默认地址' })
  @ApiParam({ name: 'id', description: '地址ID' })
  async setDefaultAddress(
    @Param('id') id: string,
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<EmployeeAddress> {
    const address = await this.addressRepository.findOne({
      where: { id, employeeId, enterpriseId },
    });

    if (!address) {
      throw new Error('地址不存在');
    }

    await this.addressRepository.update(
      { employeeId, enterpriseId, isDefault: true },
      { isDefault: false },
    );

    address.isDefault = true;
    return this.addressRepository.save(address);
  }

  @Post('giftbox/preview')
  @ApiOperation({ summary: '预览礼盒订单（计算额度）' })
  async previewGiftboxOrder(
    @Body() dto: PreviewGiftboxOrderDto,
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<GiftboxOrderPreview> {
    if (dto.employeeId !== employeeId) {
      throw new Error('只能预览自己的订单');
    }

    return this.employeeQuotaService.previewGiftboxOrder(
      dto.employeeId,
      enterpriseId,
      dto.selections,
    );
  }

  @Post('giftbox/order')
  @ApiOperation({ summary: '提交礼盒订单（扣减额度）' })
  async submitGiftboxOrder(
    @Body() dto: SubmitGiftboxOrderDto,
    @Query('employeeId') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ) {
    if (dto.employeeId !== employeeId) {
      throw new Error('只能提交自己的订单');
    }

    const address = await this.addressRepository.findOne({
      where: { id: dto.addressId, employeeId, enterpriseId },
    });

    if (!address) {
      throw new Error('地址不存在或不属于当前员工');
    }

    const preview = await this.employeeQuotaService.previewGiftboxOrder(
      dto.employeeId,
      enterpriseId,
      dto.selections,
    );

    if (!preview.isWithinQuota) {
      throw new Error(`额度不足，超出 ${preview.excessAmount} 元`);
    }

    const consumeResult = await this.employeeQuotaService.consumeQuota(
      dto.employeeId,
      enterpriseId,
      preview.totalAmount,
      employeeId,
    );

    return {
      success: true,
      orderNo: `ORD${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      totalAmount: preview.totalAmount,
      remainingQuota: consumeResult.remainingQuota,
      selections: preview.selections,
      address,
    };
  }
}
