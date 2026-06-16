import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from '../entities/employee.entity';
import { EmployeeAddress } from '../entities/employee-address.entity';
import {
  AddressValidationResult,
  EmployeeValidationResult,
  DuplicateCheckResult,
  ParsedEmployeeRow,
} from '../interfaces/import-result.interface';

@Injectable()
export class AddressValidatorService {
  private readonly phoneRegex = /^1[3-9]\d{9}$/;
  private readonly provinceList = [
    '北京市', '天津市', '河北省', '山西省', '内蒙古自治区',
    '辽宁省', '吉林省', '黑龙江省',
    '上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省',
    '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省',
    '重庆市', '四川省', '贵州省', '云南省', '西藏自治区',
    '陕西省', '甘肃省', '青海省', '宁夏回族自治区', '新疆维吾尔自治区',
    '香港特别行政区', '澳门特别行政区', '台湾省',
  ];

  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @InjectRepository(EmployeeAddress)
    private readonly addressRepository: Repository<EmployeeAddress>,
  ) {}

  validatePhone(phone: string): boolean {
    if (!phone) return false;
    const cleanPhone = phone.replace(/\s|-/g, '');
    return this.phoneRegex.test(cleanPhone);
  }

  validateProvince(province: string): boolean {
    if (!province) return false;
    return this.provinceList.some(p => p.includes(province) || province.includes(p));
  }

  validateAddress(address: {
    province?: string;
    city?: string;
    district?: string;
    detailAddress?: string;
    recipientName?: string;
    recipientPhone?: string;
  }): AddressValidationResult {
    const errors: string[] = [];

    if (!address.recipientName) {
      errors.push('收件人姓名不能为空');
    }

    if (!address.recipientPhone) {
      errors.push('收件人手机号不能为空');
    } else if (!this.validatePhone(address.recipientPhone)) {
      errors.push(`手机号格式不正确: ${address.recipientPhone}`);
    }

    if (!address.province) {
      errors.push('省份不能为空');
    } else if (!this.validateProvince(address.province)) {
      errors.push(`省份不合法: ${address.province}`);
    }

    if (!address.city) {
      errors.push('城市不能为空');
    }

    if (!address.district) {
      errors.push('区县不能为空');
    }

    if (!address.detailAddress) {
      errors.push('详细地址不能为空');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  async checkDuplicate(
    enterpriseId: string,
    phone: string,
    name: string,
    excludeEmployeeId?: string,
  ): Promise<DuplicateCheckResult> {
    const queryBuilder = this.employeeRepository
      .createQueryBuilder('employee')
      .where('employee.enterpriseId = :enterpriseId', { enterpriseId })
      .andWhere('employee.phone = :phone', { phone })
      .andWhere('employee.name = :name', { name });

    if (excludeEmployeeId) {
      queryBuilder.andWhere('employee.id != :excludeEmployeeId', { excludeEmployeeId });
    }

    const existing = await queryBuilder.getOne();

    if (existing) {
      return {
        isDuplicate: true,
        existingEmployeeId: existing.id,
        duplicateField: 'phone+name',
      };
    }

    return {
      isDuplicate: false,
    };
  }

  async checkEmployeeNoDuplicate(
    enterpriseId: string,
    employeeNo: string,
    excludeEmployeeId?: string,
  ): Promise<DuplicateCheckResult> {
    const queryBuilder = this.employeeRepository
      .createQueryBuilder('employee')
      .where('employee.enterpriseId = :enterpriseId', { enterpriseId })
      .andWhere('employee.employeeNo = :employeeNo', { employeeNo });

    if (excludeEmployeeId) {
      queryBuilder.andWhere('employee.id != :excludeEmployeeId', { excludeEmployeeId });
    }

    const existing = await queryBuilder.getOne();

    if (existing) {
      return {
        isDuplicate: true,
        existingEmployeeId: existing.id,
        duplicateField: 'employeeNo',
      };
    }

    return {
      isDuplicate: false,
    };
  }

  validateEmployeeRow(row: ParsedEmployeeRow, rowIndex: number): EmployeeValidationResult {
    const errors: string[] = [];

    if (!row.employeeNo) {
      errors.push(`第${rowIndex}行: 员工工号不能为空`);
    }

    if (!row.name) {
      errors.push(`第${rowIndex}行: 姓名不能为空`);
    }

    if (!row.phone) {
      errors.push(`第${rowIndex}行: 手机号不能为空`);
    } else if (!this.validatePhone(row.phone)) {
      errors.push(`第${rowIndex}行: 手机号格式不正确: ${row.phone}`);
    }

    if (!row.department) {
      errors.push(`第${rowIndex}行: 部门不能为空`);
    }

    if (!row.position) {
      errors.push(`第${rowIndex}行: 职位不能为空`);
    }

    if (row.province || row.city || row.district || row.detailAddress) {
      const addressValidation = this.validateAddress({
        province: row.province,
        city: row.city,
        district: row.district,
        detailAddress: row.detailAddress,
        recipientName: row.recipientName || row.name,
        recipientPhone: row.recipientPhone || row.phone,
      });
      if (!addressValidation.isValid) {
        errors.push(...addressValidation.errors.map(e => `第${rowIndex}行: ${e}`));
      }
    }

    if (row.personalQuota !== undefined && row.personalQuota !== null) {
      const quota = Number(row.personalQuota);
      if (isNaN(quota) || quota < 0) {
        errors.push(`第${rowIndex}行: 个人额度必须是非负数字`);
      }
    }

    if (row.positionQuota !== undefined && row.positionQuota !== null) {
      const quota = Number(row.positionQuota);
      if (isNaN(quota) || quota < 0) {
        errors.push(`第${rowIndex}行: 职位额度必须是非负数字`);
      }
    }

    if (row.departmentQuota !== undefined && row.departmentQuota !== null) {
      const quota = Number(row.departmentQuota);
      if (isNaN(quota) || quota < 0) {
        errors.push(`第${rowIndex}行: 部门额度必须是非负数字`);
      }
    }

    return {
      isValid: errors.length === 0,
      isDuplicate: false,
      errors,
    };
  }

  async validateAndCheckDuplicate(
    enterpriseId: string,
    row: ParsedEmployeeRow,
    rowIndex: number,
  ): Promise<EmployeeValidationResult> {
    const validation = this.validateEmployeeRow(row, rowIndex);

    if (validation.isValid && row.phone && row.name) {
      const duplicateCheck = await this.checkDuplicate(
        enterpriseId,
        row.phone.replace(/\s|-/g, ''),
        row.name.trim(),
      );

      if (duplicateCheck.isDuplicate) {
        validation.isDuplicate = true;
        validation.errors.push(`第${rowIndex}行: 该企业下已存在相同手机号+姓名的员工`);
      }
    }

    if (validation.isValid && row.employeeNo) {
      const employeeNoDuplicate = await this.checkEmployeeNoDuplicate(
        enterpriseId,
        row.employeeNo.trim(),
      );

      if (employeeNoDuplicate.isDuplicate) {
        validation.isDuplicate = true;
        validation.errors.push(`第${rowIndex}行: 该企业下已存在相同工号的员工`);
      }
    }

    return validation;
  }

  normalizePhone(phone: string): string {
    return phone ? phone.replace(/\s|-/g, '') : phone;
  }

  buildFullAddress(province: string, city: string, district: string, detailAddress: string): string {
    return `${province}${city}${district}${detailAddress}`;
  }
}
