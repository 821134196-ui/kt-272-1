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
  UploadedFile,
  UseInterceptors,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiConsumes,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee, EmployeeStatus } from '../entities/employee.entity';
import { EmployeeAddress } from '../entities/employee-address.entity';
import { EmployeeImportService } from '../services/employee-import.service';
import { AddressValidatorService } from '../services/address-validator.service';
import { EmployeeQuotaService } from '../services/employee-quota.service';
import { PrivacyService, ViewerRole } from '../services/privacy-service';
import { ImportEmployeesDto, ImportTemplateDto } from '../dto/import-employees.dto';
import { CreateEmployeeDto, UpdateEmployeeDto } from '../dto/create-address.dto';
import {
  SetDepartmentQuotaDto,
  SetPositionQuotaDto,
  SetPersonalQuotaDto,
  BatchSetQuotaDto,
} from '../dto/employee-quota.dto';
import { ImportResult } from '../interfaces/import-result.interface';

@ApiTags('Admin - 员工地址管理')
@ApiBearerAuth()
@Controller('admin/employee-address')
export class EmployeeAdminController {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @InjectRepository(EmployeeAddress)
    private readonly addressRepository: Repository<EmployeeAddress>,
    private readonly employeeImportService: EmployeeImportService,
    private readonly addressValidatorService: AddressValidatorService,
    private readonly employeeQuotaService: EmployeeQuotaService,
    private readonly privacyService: PrivacyService,
  ) {}

  @Get('employees')
  @ApiOperation({ summary: '获取员工列表' })
  @ApiQuery({ name: 'page', required: false, description: '页码', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量', type: Number })
  @ApiQuery({ name: 'department', required: false, description: '部门' })
  @ApiQuery({ name: 'position', required: false, description: '职位' })
  @ApiQuery({ name: 'status', required: false, description: '员工状态', enum: EmployeeStatus })
  @ApiQuery({ name: 'keyword', required: false, description: '搜索关键词（姓名/手机号/工号）' })
  async getEmployees(
    @Query('enterpriseId') enterpriseId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('department') department?: string,
    @Query('position') position?: string,
    @Query('status') status?: EmployeeStatus,
    @Query('keyword') keyword?: string,
  ): Promise<{ data: Employee[]; total: number }> {
    const queryBuilder = this.employeeRepository
      .createQueryBuilder('employee')
      .where('employee.enterpriseId = :enterpriseId', { enterpriseId })
      .leftJoinAndSelect('employee.addresses', 'addresses');

    if (department) {
      queryBuilder.andWhere('employee.department = :department', { department });
    }

    if (position) {
      queryBuilder.andWhere('employee.position = :position', { position });
    }

    if (status) {
      queryBuilder.andWhere('employee.status = :status', { status });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(employee.name LIKE :keyword OR employee.phone LIKE :keyword OR employee.employeeNo LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    const total = await queryBuilder.getCount();

    if (page !== undefined && limit !== undefined) {
      queryBuilder.skip((page - 1) * limit).take(limit);
    }

    const employees = await queryBuilder.getMany();
    const maskedEmployees = this.privacyService.maskEmployeeWithAddressesList(
      employees,
      ViewerRole.ADMIN,
    );

    return { data: maskedEmployees, total };
  }

  @Get('employees/:id')
  @ApiOperation({ summary: '获取员工详情' })
  @ApiParam({ name: 'id', description: '员工ID' })
  async getEmployee(@Param('id') id: string, @Query('enterpriseId') enterpriseId: string): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { id, enterpriseId },
      relations: ['addresses'],
    });

    if (!employee) {
      throw new Error('员工不存在');
    }

    return this.privacyService.maskEmployeeWithAddresses(employee, ViewerRole.ADMIN);
  }

  @Post('employees')
  @ApiOperation({ summary: '创建员工' })
  @ApiResponse({ status: 201, description: '创建成功', type: Employee })
  async createEmployee(
    @Body() dto: CreateEmployeeDto,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<Employee> {
    const duplicateCheck = await this.addressValidatorService.checkDuplicate(
      enterpriseId,
      dto.phone,
      dto.name,
    );

    if (duplicateCheck.isDuplicate) {
      throw new Error('该企业下已存在相同手机号+姓名的员工');
    }

    const employeeNoDuplicate = await this.addressValidatorService.checkEmployeeNoDuplicate(
      enterpriseId,
      dto.employeeNo,
    );

    if (employeeNoDuplicate.isDuplicate) {
      throw new Error('该企业下已存在相同工号的员工');
    }

    const quotaResult = this.employeeQuotaService.calculateEffectiveQuota(
      dto.personalQuota,
      dto.positionQuota,
      dto.departmentQuota,
    );

    const employee = this.employeeRepository.create({
      ...dto,
      enterpriseId,
      effectiveQuota: quotaResult.effectiveQuota,
      usedQuota: 0,
      remainingQuota: quotaResult.effectiveQuota,
    });

    return this.employeeRepository.save(employee);
  }

  @Put('employees/:id')
  @ApiOperation({ summary: '更新员工' })
  @ApiParam({ name: 'id', description: '员工ID' })
  async updateEmployee(
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({ where: { id, enterpriseId } });

    if (!employee) {
      throw new Error('员工不存在');
    }

    if (dto.phone && dto.name) {
      const duplicateCheck = await this.addressValidatorService.checkDuplicate(
        enterpriseId,
        dto.phone,
        dto.name,
        id,
      );

      if (duplicateCheck.isDuplicate) {
        throw new Error('该企业下已存在相同手机号+姓名的员工');
      }
    }

    if (dto.employeeNo) {
      const employeeNoDuplicate = await this.addressValidatorService.checkEmployeeNoDuplicate(
        enterpriseId,
        dto.employeeNo,
        id,
      );

      if (employeeNoDuplicate.isDuplicate) {
        throw new Error('该企业下已存在相同工号的员工');
      }
    }

    const updatedEmployee = this.employeeRepository.merge(employee, dto);

    if (dto.personalQuota !== undefined || dto.positionQuota !== undefined || dto.departmentQuota !== undefined) {
      const quotaResult = this.employeeQuotaService.calculateEffectiveQuota(
        dto.personalQuota !== undefined ? dto.personalQuota : employee.personalQuota,
        dto.positionQuota !== undefined ? dto.positionQuota : employee.positionQuota,
        dto.departmentQuota !== undefined ? dto.departmentQuota : employee.departmentQuota,
      );
      updatedEmployee.effectiveQuota = quotaResult.effectiveQuota;
      updatedEmployee.remainingQuota = updatedEmployee.effectiveQuota - updatedEmployee.usedQuota;
    }

    return this.employeeRepository.save(updatedEmployee);
  }

  @Delete('employees/:id')
  @ApiOperation({ summary: '删除员工' })
  @ApiParam({ name: 'id', description: '员工ID' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteEmployee(@Param('id') id: string, @Query('enterpriseId') enterpriseId: string): Promise<void> {
    const employee = await this.employeeRepository.findOne({ where: { id, enterpriseId } });

    if (!employee) {
      throw new Error('员工不存在');
    }

    await this.employeeRepository.softDelete(id);
  }

  @Get('employees/:id/addresses')
  @ApiOperation({ summary: '获取员工地址列表' })
  @ApiParam({ name: 'id', description: '员工ID' })
  async getEmployeeAddresses(
    @Param('id') employeeId: string,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<EmployeeAddress[]> {
    const addresses = await this.addressRepository.find({
      where: { employeeId, enterpriseId },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });

    return this.privacyService.maskAddressList(addresses, ViewerRole.ADMIN);
  }

  @Post('import/template')
  @ApiOperation({ summary: '下载导入模板' })
  async downloadTemplate(
    @Body() dto: ImportTemplateDto,
    @Res() res: Response,
  ): Promise<void> {
    const { buffer, fileName, contentType } = this.employeeImportService.generateTemplate(dto.format);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=${encodeURIComponent(fileName)}`);
    res.send(buffer);
  }

  @Post('import')
  @ApiOperation({ summary: '批量导入员工' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async importEmployees(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: ImportEmployeesDto,
    @Query('enterpriseId') enterpriseId: string,
  ): Promise<ImportResult> {
    if (!file) {
      throw new Error('请上传文件');
    }

    return this.employeeImportService.importEmployees(
      enterpriseId,
      file.buffer,
      file.originalname,
      file.size,
      dto,
    );
  }

  @Get('import/history')
  @ApiOperation({ summary: '获取导入历史记录' })
  async getImportHistory(
    @Query('enterpriseId') enterpriseId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.employeeImportService.getImportHistory(enterpriseId, page, limit);
  }

  @Get('import/:batchNo')
  @ApiOperation({ summary: '获取导入详情' })
  @ApiParam({ name: 'batchNo', description: '导入批次号' })
  async getImportDetail(
    @Param('batchNo') batchNo: string,
    @Query('enterpriseId') enterpriseId: string,
  ) {
    return this.employeeImportService.getImportDetail(batchNo, enterpriseId);
  }

  @Post('quota/department')
  @ApiOperation({ summary: '设置部门额度' })
  async setDepartmentQuota(
    @Body() dto: SetDepartmentQuotaDto,
    @Query('enterpriseId') enterpriseId: string,
  ) {
    return this.employeeQuotaService.setDepartmentQuota(enterpriseId, dto);
  }

  @Post('quota/position')
  @ApiOperation({ summary: '设置职位额度' })
  async setPositionQuota(
    @Body() dto: SetPositionQuotaDto,
    @Query('enterpriseId') enterpriseId: string,
  ) {
    return this.employeeQuotaService.setPositionQuota(enterpriseId, dto);
  }

  @Post('quota/personal')
  @ApiOperation({ summary: '设置个人额度' })
  async setPersonalQuota(
    @Body() dto: SetPersonalQuotaDto,
    @Query('enterpriseId') enterpriseId: string,
  ) {
    return this.employeeQuotaService.setPersonalQuota(enterpriseId, dto);
  }

  @Post('quota/batch')
  @ApiOperation({ summary: '批量设置额度' })
  async batchSetQuota(
    @Body() dto: BatchSetQuotaDto,
    @Query('enterpriseId') enterpriseId: string,
  ) {
    return this.employeeQuotaService.batchSetQuota(enterpriseId, dto);
  }

  @Get('quota/usage')
  @ApiOperation({ summary: '获取额度使用情况列表' })
  @ApiQuery({ name: 'department', required: false, description: '部门' })
  @ApiQuery({ name: 'position', required: false, description: '职位' })
  @ApiQuery({ name: 'page', required: false, description: '页码', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量', type: Number })
  async getQuotaUsageList(
    @Query('enterpriseId') enterpriseId: string,
    @Query('department') department?: string,
    @Query('position') position?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.employeeQuotaService.getQuotaUsageList(enterpriseId, department, position, page, limit);
  }

  @Post('quota/recalculate')
  @ApiOperation({ summary: '重新计算所有员工额度' })
  async recalculateAllQuota(@Query('enterpriseId') enterpriseId: string) {
    return this.employeeQuotaService.recalculateAllQuota(enterpriseId);
  }
}
