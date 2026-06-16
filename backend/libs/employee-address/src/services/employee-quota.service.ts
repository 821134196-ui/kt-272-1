import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Employee, QuotaLevel, EmployeeStatus } from '../entities/employee.entity';
import {
  SetDepartmentQuotaDto,
  SetPositionQuotaDto,
  SetPersonalQuotaDto,
  BatchSetQuotaDto,
  QuotaUsageDto,
} from '../dto/employee-quota.dto';
import {
  QuotaCalculationResult,
  GiftboxOrderPreview,
} from '../interfaces/import-result.interface';

@Injectable()
export class EmployeeQuotaService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}

  calculateEffectiveQuota(
    personalQuota?: number,
    positionQuota?: number,
    departmentQuota?: number,
  ): QuotaCalculationResult {
    let level: QuotaLevel = QuotaLevel.DEPARTMENT;
    let effectiveQuota = 0;

    if (personalQuota !== undefined && personalQuota !== null) {
      level = QuotaLevel.PERSONAL;
      effectiveQuota = personalQuota;
    } else if (positionQuota !== undefined && positionQuota !== null) {
      level = QuotaLevel.POSITION;
      effectiveQuota = positionQuota;
    } else if (departmentQuota !== undefined && departmentQuota !== null) {
      level = QuotaLevel.DEPARTMENT;
      effectiveQuota = departmentQuota;
    }

    return {
      effectiveQuota,
      level,
      usedQuota: 0,
      remainingQuota: effectiveQuota,
    };
  }

  async setDepartmentQuota(
    enterpriseId: string,
    dto: SetDepartmentQuotaDto,
    operatorId?: string,
  ): Promise<{ updated: number }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const employees = await queryRunner.manager.find(Employee, {
        where: { enterpriseId, department: dto.department, status: EmployeeStatus.ACTIVE },
      });

      for (const employee of employees) {
        employee.departmentQuota = dto.quota;
        const result = this.calculateEffectiveQuota(
          employee.personalQuota,
          employee.positionQuota,
          employee.departmentQuota,
        );
        employee.effectiveQuota = result.effectiveQuota;
        employee.remainingQuota = employee.effectiveQuota - employee.usedQuota;
        employee.updatedBy = operatorId;
      }

      await queryRunner.manager.save(employees);
      await queryRunner.commitTransaction();

      return { updated: employees.length };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async setPositionQuota(
    enterpriseId: string,
    dto: SetPositionQuotaDto,
    operatorId?: string,
  ): Promise<{ updated: number }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const employees = await queryRunner.manager.find(Employee, {
        where: { enterpriseId, position: dto.position, status: EmployeeStatus.ACTIVE },
      });

      for (const employee of employees) {
        employee.positionQuota = dto.quota;
        const result = this.calculateEffectiveQuota(
          employee.personalQuota,
          employee.positionQuota,
          employee.departmentQuota,
        );
        employee.effectiveQuota = result.effectiveQuota;
        employee.remainingQuota = employee.effectiveQuota - employee.usedQuota;
        employee.updatedBy = operatorId;
      }

      await queryRunner.manager.save(employees);
      await queryRunner.commitTransaction();

      return { updated: employees.length };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async setPersonalQuota(
    enterpriseId: string,
    dto: SetPersonalQuotaDto,
    operatorId?: string,
  ): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { id: dto.employeeId, enterpriseId },
    });

    if (!employee) {
      throw new BadRequestException('员工不存在');
    }

    employee.personalQuota = dto.quota;
    employee.updatedBy = operatorId;

    const result = this.calculateEffectiveQuota(
      employee.personalQuota,
      employee.positionQuota,
      employee.departmentQuota,
    );
    employee.effectiveQuota = result.effectiveQuota;
    employee.remainingQuota = employee.effectiveQuota - employee.usedQuota;

    return this.employeeRepository.save(employee);
  }

  async batchSetQuota(
    enterpriseId: string,
    dto: BatchSetQuotaDto,
    operatorId?: string,
  ): Promise<{ updated: number }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let employees: Employee[] = [];

      if (dto.level === QuotaLevel.DEPARTMENT) {
        if (!dto.department) {
          throw new BadRequestException('部门级别需要指定部门名称');
        }
        employees = await queryRunner.manager.find(Employee, {
          where: { enterpriseId, department: dto.department, status: EmployeeStatus.ACTIVE },
        });
        for (const emp of employees) {
          emp.departmentQuota = dto.quota;
        }
      } else if (dto.level === QuotaLevel.POSITION) {
        if (!dto.position) {
          throw new BadRequestException('职位级别需要指定职位名称');
        }
        employees = await queryRunner.manager.find(Employee, {
          where: { enterpriseId, position: dto.position, status: EmployeeStatus.ACTIVE },
        });
        for (const emp of employees) {
          emp.positionQuota = dto.quota;
        }
      } else if (dto.level === QuotaLevel.PERSONAL) {
        if (!dto.employeeIds || dto.employeeIds.length === 0) {
          throw new BadRequestException('个人级别需要指定员工ID列表');
        }
        employees = await queryRunner.manager.findByIds(Employee, dto.employeeIds, {
          where: { enterpriseId, status: EmployeeStatus.ACTIVE },
        });
        for (const emp of employees) {
          emp.personalQuota = dto.quota;
        }
      }

      for (const employee of employees) {
        const result = this.calculateEffectiveQuota(
          employee.personalQuota,
          employee.positionQuota,
          employee.departmentQuota,
        );
        employee.effectiveQuota = result.effectiveQuota;
        employee.remainingQuota = employee.effectiveQuota - employee.usedQuota;
        employee.updatedBy = operatorId;
      }

      await queryRunner.manager.save(employees);
      await queryRunner.commitTransaction();

      return { updated: employees.length };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getEmployeeQuota(employeeId: string, enterpriseId: string): Promise<QuotaCalculationResult> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, enterpriseId },
    });

    if (!employee) {
      throw new BadRequestException('员工不存在');
    }

    const result = this.calculateEffectiveQuota(
      employee.personalQuota,
      employee.positionQuota,
      employee.departmentQuota,
    );

    return {
      ...result,
      usedQuota: employee.usedQuota,
      remainingQuota: employee.remainingQuota,
    };
  }

  async getQuotaUsageList(
    enterpriseId: string,
    department?: string,
    position?: string,
    page?: number,
    limit?: number,
  ): Promise<{ data: QuotaUsageDto[]; total: number }> {
    const queryBuilder = this.employeeRepository
      .createQueryBuilder('employee')
      .where('employee.enterpriseId = :enterpriseId', { enterpriseId })
      .andWhere('employee.status = :status', { status: EmployeeStatus.ACTIVE });

    if (department) {
      queryBuilder.andWhere('employee.department = :department', { department });
    }

    if (position) {
      queryBuilder.andWhere('employee.position = :position', { position });
    }

    const total = await queryBuilder.getCount();

    if (page !== undefined && limit !== undefined) {
      queryBuilder.skip((page - 1) * limit).take(limit);
    }

    const employees = await queryBuilder.getMany();

    const data: QuotaUsageDto[] = employees.map(emp => {
      const result = this.calculateEffectiveQuota(
        emp.personalQuota,
        emp.positionQuota,
        emp.departmentQuota,
      );
      return {
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        position: emp.position,
        effectiveQuota: emp.effectiveQuota,
        usedQuota: emp.usedQuota,
        remainingQuota: emp.remainingQuota,
        quotaLevel: result.level,
      };
    });

    return { data, total };
  }

  async previewGiftboxOrder(
    employeeId: string,
    enterpriseId: string,
    selections: Array<{ itemId: string; itemName: string; quantity: number; unitPrice: number }>,
  ): Promise<GiftboxOrderPreview> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, enterpriseId },
    });

    if (!employee) {
      throw new BadRequestException('员工不存在');
    }

    if (employee.status !== EmployeeStatus.ACTIVE) {
      throw new BadRequestException('员工状态不正常，无法下单');
    }

    const selectionsWithSubtotal = selections.map(s => ({
      ...s,
      subtotal: s.quantity * s.unitPrice,
    }));

    const totalAmount = selectionsWithSubtotal.reduce((sum, s) => sum + s.subtotal, 0);
    const availableQuota = employee.remainingQuota;
    const remainingQuotaAfterOrder = availableQuota - totalAmount;
    const isWithinQuota = remainingQuotaAfterOrder >= 0;

    return {
      employeeId: employee.id,
      employeeName: employee.name,
      selections: selectionsWithSubtotal,
      totalAmount,
      availableQuota,
      remainingQuotaAfterOrder,
      isWithinQuota,
      excessAmount: isWithinQuota ? undefined : Math.abs(remainingQuotaAfterOrder),
    };
  }

  async consumeQuota(
    employeeId: string,
    enterpriseId: string,
    amount: number,
    operatorId?: string,
  ): Promise<{ success: boolean; remainingQuota: number }> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, enterpriseId },
    });

    if (!employee) {
      throw new BadRequestException('员工不存在');
    }

    if (employee.remainingQuota < amount) {
      throw new BadRequestException(`额度不足，剩余额度: ${employee.remainingQuota}，需要: ${amount}`);
    }

    employee.usedQuota = Number((employee.usedQuota + amount).toFixed(2));
    employee.remainingQuota = Number((employee.remainingQuota - amount).toFixed(2));
    employee.updatedBy = operatorId;

    await this.employeeRepository.save(employee);

    return {
      success: true,
      remainingQuota: employee.remainingQuota,
    };
  }

  async refundQuota(
    employeeId: string,
    enterpriseId: string,
    amount: number,
    operatorId?: string,
  ): Promise<{ success: boolean; remainingQuota: number }> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, enterpriseId },
    });

    if (!employee) {
      throw new BadRequestException('员工不存在');
    }

    employee.usedQuota = Number(Math.max(0, employee.usedQuota - amount).toFixed(2));
    employee.remainingQuota = Number((employee.remainingQuota + amount).toFixed(2));
    employee.updatedBy = operatorId;

    await this.employeeRepository.save(employee);

    return {
      success: true,
      remainingQuota: employee.remainingQuota,
    };
  }

  async recalculateAllQuota(enterpriseId: string, operatorId?: string): Promise<{ updated: number }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const employees = await queryRunner.manager.find(Employee, {
        where: { enterpriseId },
      });

      for (const employee of employees) {
        const result = this.calculateEffectiveQuota(
          employee.personalQuota,
          employee.positionQuota,
          employee.departmentQuota,
        );
        employee.effectiveQuota = result.effectiveQuota;
        employee.remainingQuota = Number((employee.effectiveQuota - employee.usedQuota).toFixed(2));
        employee.updatedBy = operatorId;
      }

      await queryRunner.manager.save(employees);
      await queryRunner.commitTransaction();

      return { updated: employees.length };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
