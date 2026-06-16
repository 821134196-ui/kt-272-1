import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as XLSX from 'xlsx';
import * as Papa from 'papaparse';
import { v4 as uuidv4 } from 'uuid';
import { Employee, EmployeeStatus } from '../entities/employee.entity';
import { EmployeeAddress, AddressStatus } from '../entities/employee-address.entity';
import {
  EmployeeBatchImport,
  ImportStatus,
  ImportFileType,
} from '../entities/employee-batch-import.entity';
import { AddressValidatorService } from './address-validator.service';
import { ImportEmployeesDto, ImportMode } from '../dto/import-employees.dto';
import {
  ImportResult,
  ParsedEmployeeRow,
  ImportErrorDetail,
} from '../interfaces/import-result.interface';

@Injectable()
export class EmployeeImportService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly addressValidatorService: AddressValidatorService,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @InjectRepository(EmployeeAddress)
    private readonly addressRepository: Repository<EmployeeAddress>,
    @InjectRepository(EmployeeBatchImport)
    private readonly batchImportRepository: Repository<EmployeeBatchImport>,
  ) {}

  async parseFile(
    fileBuffer: Buffer,
    fileName: string,
  ): Promise<{ rows: ParsedEmployeeRow[]; fileType: ImportFileType }> {
    const ext = fileName.split('.').pop()?.toLowerCase();
    let fileType: ImportFileType;
    let rows: ParsedEmployeeRow[];

    if (ext === 'xlsx' || ext === 'xls') {
      fileType = ImportFileType.EXCEL;
      rows = this.parseExcel(fileBuffer);
    } else if (ext === 'csv') {
      fileType = ImportFileType.CSV;
      rows = this.parseCSV(fileBuffer);
    } else {
      throw new BadRequestException('不支持的文件格式，仅支持 .xlsx, .xls, .csv');
    }

    return { rows, fileType };
  }

  private parseExcel(fileBuffer: Buffer): ParsedEmployeeRow[] {
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    if (jsonData.length < 2) {
      throw new BadRequestException('Excel文件为空或格式不正确');
    }

    const headers = (jsonData[0] as string[]).map(h => String(h || '').trim().toLowerCase());
    const rows: ParsedEmployeeRow[] = [];

    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i] as any[];
      if (row.every(cell => cell === undefined || cell === null || cell === '')) {
        continue;
      }

      const parsedRow: ParsedEmployeeRow = {
        rowIndex: i + 1,
        employeeNo: this.getCellValue(row, headers, ['员工工号', '工号', 'employeeno', 'employee_no', 'no']),
        name: this.getCellValue(row, headers, ['姓名', 'name', '员工姓名']),
        phone: this.getCellValue(row, headers, ['手机号', '手机', '电话', 'phone', 'telephone', 'mobile']),
        email: this.getCellValue(row, headers, ['邮箱', 'email', '电子邮箱']),
        department: this.getCellValue(row, headers, ['部门', 'department', '所属部门']),
        position: this.getCellValue(row, headers, ['职位', '岗位', 'position', 'job']),
        province: this.getCellValue(row, headers, ['省份', '省', 'province']),
        city: this.getCellValue(row, headers, ['城市', '市', 'city']),
        district: this.getCellValue(row, headers, ['区县', '区/县', 'district', 'county']),
        detailAddress: this.getCellValue(row, headers, ['详细地址', '地址', 'detailaddress', 'address']),
        recipientName: this.getCellValue(row, headers, ['收件人', '收件人姓名', 'recipientname']),
        recipientPhone: this.getCellValue(row, headers, ['收件人电话', '收件人手机号', 'recipientphone']),
        hireDate: this.getCellValue(row, headers, ['入职日期', '入职时间', 'hiredate']),
        personalQuota: this.getCellValue(row, headers, ['个人额度', 'personalquota']),
        positionQuota: this.getCellValue(row, headers, ['职位额度', 'positionquota']),
        departmentQuota: this.getCellValue(row, headers, ['部门额度', 'departmentquota']),
        remark: this.getCellValue(row, headers, ['备注', 'remark']),
      };

      rows.push(parsedRow);
    }

    return rows;
  }

  private parseCSV(fileBuffer: Buffer): ParsedEmployeeRow[] {
    const content = fileBuffer.toString('utf-8');
    const result = Papa.parse(content, { header: true, skipEmptyLines: true });

    if (result.errors.length > 0) {
      throw new BadRequestException(`CSV解析错误: ${result.errors[0].message}`);
    }

    const rows: ParsedEmployeeRow[] = [];
    const data = result.data as any[];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const keys = Object.keys(row).map(k => k.toLowerCase());

      const parsedRow: ParsedEmployeeRow = {
        rowIndex: i + 2,
        employeeNo: this.getRowValue(row, keys, ['员工工号', '工号', 'employeeno', 'employee_no', 'no']),
        name: this.getRowValue(row, keys, ['姓名', 'name', '员工姓名']),
        phone: this.getRowValue(row, keys, ['手机号', '手机', '电话', 'phone', 'telephone', 'mobile']),
        email: this.getRowValue(row, keys, ['邮箱', 'email', '电子邮箱']),
        department: this.getRowValue(row, keys, ['部门', 'department', '所属部门']),
        position: this.getRowValue(row, keys, ['职位', '岗位', 'position', 'job']),
        province: this.getRowValue(row, keys, ['省份', '省', 'province']),
        city: this.getRowValue(row, keys, ['城市', '市', 'city']),
        district: this.getRowValue(row, keys, ['区县', '区/县', 'district', 'county']),
        detailAddress: this.getRowValue(row, keys, ['详细地址', '地址', 'detailaddress', 'address']),
        recipientName: this.getRowValue(row, keys, ['收件人', '收件人姓名', 'recipientname']),
        recipientPhone: this.getRowValue(row, keys, ['收件人电话', '收件人手机号', 'recipientphone']),
        hireDate: this.getRowValue(row, keys, ['入职日期', '入职时间', 'hiredate']),
        personalQuota: this.getRowValue(row, keys, ['个人额度', 'personalquota']),
        positionQuota: this.getRowValue(row, keys, ['职位额度', 'positionquota']),
        departmentQuota: this.getRowValue(row, keys, ['部门额度', 'departmentquota']),
        remark: this.getRowValue(row, keys, ['备注', 'remark']),
      };

      rows.push(parsedRow);
    }

    return rows;
  }

  private getCellValue(row: any[], headers: string[], possibleNames: string[]): string | undefined {
    for (const name of possibleNames) {
      const lowerName = name.toLowerCase();
      const index = headers.findIndex(h => h === lowerName || h.includes(lowerName) || lowerName.includes(h));
      if (index !== -1 && row[index] !== undefined && row[index] !== null) {
        return String(row[index]).trim();
      }
    }
    return undefined;
  }

  private getRowValue(row: any, keys: string[], possibleNames: string[]): string | undefined {
    const rowKeys = Object.keys(row);
    for (const name of possibleNames) {
      const lowerName = name.toLowerCase();
      const key = rowKeys.find(k => k.toLowerCase() === lowerName || k.toLowerCase().includes(lowerName) || lowerName.includes(k.toLowerCase()));
      if (key && row[key] !== undefined && row[key] !== null) {
        return String(row[key]).trim();
      }
    }
    return undefined;
  }

  async importEmployees(
    enterpriseId: string,
    fileBuffer: Buffer,
    fileName: string,
    fileSize: number,
    dto: ImportEmployeesDto,
    operatorId?: string,
  ): Promise<ImportResult> {
    const { rows, fileType } = await this.parseFile(fileBuffer, fileName);

    const batchNo = `IMP${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const batchImport = this.batchImportRepository.create({
      batchNo,
      fileName,
      fileType,
      fileSize,
      status: ImportStatus.PROCESSING,
      totalCount: rows.length,
      enterpriseId,
      createdBy: operatorId,
      remark: dto.remark,
    });

    let savedBatchImport = await this.batchImportRepository.save(batchImport);
    const startedAt = new Date();

    const errorDetails: ImportErrorDetail[] = [];
    let successCount = 0;
    let failedCount = 0;
    let skippedCount = 0;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];

        const validation = await this.addressValidatorService.validateAndCheckDuplicate(
          enterpriseId,
          row,
          row.rowIndex,
        );

        if (!validation.isValid) {
          if (validation.isDuplicate && dto.skipDuplicates) {
            skippedCount++;
            errorDetails.push({
              rowIndex: row.rowIndex,
              employeeNo: row.employeeNo,
              name: row.name,
              phone: row.phone,
              errors: validation.errors,
            });
            continue;
          }

          failedCount++;
          errorDetails.push({
            rowIndex: row.rowIndex,
            employeeNo: row.employeeNo,
            name: row.name,
            phone: row.phone,
            errors: validation.errors,
          });
          continue;
        }

        try {
          const phone = this.addressValidatorService.normalizePhone(row.phone!);
          const personalQuota = row.personalQuota ? Number(row.personalQuota) : undefined;
          const positionQuota = row.positionQuota ? Number(row.positionQuota) : undefined;
          const departmentQuota = row.departmentQuota ? Number(row.departmentQuota) : undefined;
          const effectiveQuota = this.calculateEffectiveQuota(personalQuota, positionQuota, departmentQuota);

          let employee: Employee;

          if (dto.mode === ImportMode.CREATE_ONLY || dto.mode === ImportMode.UPSERT) {
            employee = this.employeeRepository.create({
              employeeNo: row.employeeNo!.trim(),
              name: row.name!.trim(),
              phone,
              email: row.email,
              department: row.department!.trim(),
              position: row.position!.trim(),
              hireDate: row.hireDate ? new Date(row.hireDate) : undefined,
              status: EmployeeStatus.ACTIVE,
              personalQuota,
              positionQuota,
              departmentQuota,
              effectiveQuota,
              usedQuota: 0,
              remainingQuota: effectiveQuota,
              enterpriseId,
              createdBy: operatorId,
              remark: row.remark,
            });

            employee = await queryRunner.manager.save(employee);
          } else {
            const existing = await this.employeeRepository.findOne({
              where: { enterpriseId, phone, name: row.name!.trim() },
            });
            if (!existing) {
              failedCount++;
              errorDetails.push({
                rowIndex: row.rowIndex,
                employeeNo: row.employeeNo,
                name: row.name,
                phone: row.phone,
                errors: ['员工不存在，更新模式下无法创建'],
              });
              continue;
            }
            employee = existing;
          }

          if (row.province && row.city && row.district && row.detailAddress) {
            const address = this.addressRepository.create({
              employeeId: employee.id,
              recipientName: row.recipientName || row.name!.trim(),
              recipientPhone: this.addressValidatorService.normalizePhone(row.recipientPhone || row.phone!),
              province: row.province.trim(),
              city: row.city.trim(),
              district: row.district.trim(),
              detailAddress: row.detailAddress.trim(),
              fullAddress: this.addressValidatorService.buildFullAddress(
                row.province.trim(),
                row.city.trim(),
                row.district.trim(),
                row.detailAddress.trim(),
              ),
              status: AddressStatus.VERIFIED,
              isDefault: true,
              enterpriseId,
              createdBy: operatorId,
            });

            const existingDefault = await queryRunner.manager.findOne(EmployeeAddress, {
              where: { employeeId: employee.id, isDefault: true },
            });
            if (existingDefault) {
              address.isDefault = false;
            }

            await queryRunner.manager.save(address);
          }

          successCount++;
        } catch (error) {
          failedCount++;
          errorDetails.push({
            rowIndex: row.rowIndex,
            employeeNo: row.employeeNo,
            name: row.name,
            phone: row.phone,
            errors: [`保存失败: ${error.message}`],
          });
        }
      }

      await queryRunner.commitTransaction();

      const completedAt = new Date();
      const duration = (completedAt.getTime() - startedAt.getTime()) / 1000;

      savedBatchImport = await this.batchImportRepository.save({
        ...savedBatchImport,
        status: ImportStatus.COMPLETED,
        successCount,
        failedCount,
        skippedCount,
        errorDetails,
        startedAt,
        completedAt,
        duration,
        updatedBy: operatorId,
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();

      savedBatchImport = await this.batchImportRepository.save({
        ...savedBatchImport,
        status: ImportStatus.FAILED,
        errorMessage: error.message,
        startedAt,
        completedAt: new Date(),
        updatedBy: operatorId,
      });

      throw error;
    } finally {
      await queryRunner.release();
    }

    return {
      batchNo,
      totalCount: rows.length,
      successCount,
      failedCount,
      skippedCount,
      errorDetails,
      status: savedBatchImport.status,
      startedAt,
      completedAt: savedBatchImport.completedAt,
      duration: savedBatchImport.duration,
    };
  }

  private calculateEffectiveQuota(
    personalQuota?: number,
    positionQuota?: number,
    departmentQuota?: number,
  ): number {
    if (personalQuota !== undefined && personalQuota !== null) {
      return personalQuota;
    }
    if (positionQuota !== undefined && positionQuota !== null) {
      return positionQuota;
    }
    if (departmentQuota !== undefined && departmentQuota !== null) {
      return departmentQuota;
    }
    return 0;
  }

  generateTemplate(format: 'excel' | 'csv'): { buffer: Buffer; fileName: string; contentType: string } {
    const headers = [
      '员工工号', '姓名', '手机号', '邮箱', '部门', '职位',
      '省份', '城市', '区县', '详细地址',
      '收件人姓名', '收件人手机号',
      '入职日期', '个人额度', '职位额度', '部门额度', '备注',
    ];

    const sampleRow = [
      'E001', '张三', '13800138000', 'zhangsan@example.com', '技术部', '高级工程师',
      '浙江省', '杭州市', '西湖区', '文三路100号',
      '张三', '13800138000',
      '2023-01-01', '500', '400', '300', '示例数据',
    ];

    if (format === 'excel') {
      const ws = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
      ws['!cols'] = headers.map(() => ({ wch: 15 }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '员工导入模板');
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      return {
        buffer,
        fileName: '员工导入模板.xlsx',
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      };
    } else {
      const csvContent = Papa.unparse([headers, sampleRow]);
      const buffer = Buffer.from('\uFEFF' + csvContent, 'utf-8');
      return {
        buffer,
        fileName: '员工导入模板.csv',
        contentType: 'text/csv; charset=utf-8',
      };
    }
  }

  async getImportHistory(
    enterpriseId: string,
    page?: number,
    limit?: number,
  ): Promise<{ data: EmployeeBatchImport[]; total: number }> {
    const queryBuilder = this.batchImportRepository
      .createQueryBuilder('import')
      .where('import.enterpriseId = :enterpriseId', { enterpriseId })
      .orderBy('import.createdAt', 'DESC');

    const total = await queryBuilder.getCount();

    if (page !== undefined && limit !== undefined) {
      queryBuilder.skip((page - 1) * limit).take(limit);
    }

    const data = await queryBuilder.getMany();

    return { data, total };
  }

  async getImportDetail(batchNo: string, enterpriseId: string): Promise<EmployeeBatchImport> {
    const importRecord = await this.batchImportRepository.findOne({
      where: { batchNo, enterpriseId },
    });

    if (!importRecord) {
      throw new BadRequestException('导入记录不存在');
    }

    return importRecord;
  }
}
