import { Injectable } from '@nestjs/common';
import { PrivacyMaskUtil } from '@giftbox/common';
import { Employee } from '../entities/employee.entity';
import { EmployeeAddress } from '../entities/employee-address.entity';

export enum ViewerRole {
  EMPLOYEE = 'employee',
  ADMIN = 'admin',
}

@Injectable()
export class PrivacyService {
  maskEmployee(employee: Employee, viewerRole: ViewerRole, viewerEmployeeId?: string): Employee {
    if (viewerRole === ViewerRole.EMPLOYEE && viewerEmployeeId === employee.id) {
      return employee;
    }

    return {
      ...employee,
      name: PrivacyMaskUtil.maskName(employee.name),
      phone: PrivacyMaskUtil.maskPhone(employee.phone),
      email: employee.email ? PrivacyMaskUtil.maskEmail(employee.email) : employee.email,
    };
  }

  maskEmployeeList(
    employees: Employee[],
    viewerRole: ViewerRole,
    viewerEmployeeId?: string,
  ): Employee[] {
    return employees.map(emp => this.maskEmployee(emp, viewerRole, viewerEmployeeId));
  }

  maskAddress(address: EmployeeAddress, viewerRole: ViewerRole, viewerEmployeeId?: string): EmployeeAddress {
    if (viewerRole === ViewerRole.EMPLOYEE && viewerEmployeeId === address.employeeId) {
      return address;
    }

    return {
      ...address,
      recipientName: PrivacyMaskUtil.maskName(address.recipientName),
      recipientPhone: PrivacyMaskUtil.maskPhone(address.recipientPhone),
      fullAddress: PrivacyMaskUtil.maskAddress(address.fullAddress),
      detailAddress: PrivacyMaskUtil.maskAddress(address.detailAddress),
    };
  }

  maskAddressList(
    addresses: EmployeeAddress[],
    viewerRole: ViewerRole,
    viewerEmployeeId?: string,
  ): EmployeeAddress[] {
    return addresses.map(addr => this.maskAddress(addr, viewerRole, viewerEmployeeId));
  }

  maskEmployeeWithAddresses(
    employee: Employee & { addresses?: EmployeeAddress[] },
    viewerRole: ViewerRole,
    viewerEmployeeId?: string,
  ): Employee & { addresses?: EmployeeAddress[] } {
    const maskedEmployee = this.maskEmployee(employee, viewerRole, viewerEmployeeId);

    if (employee.addresses && employee.addresses.length > 0) {
      return {
        ...maskedEmployee,
        addresses: this.maskAddressList(employee.addresses, viewerRole, viewerEmployeeId),
      };
    }

    return maskedEmployee;
  }

  maskEmployeeWithAddressesList(
    employees: Array<Employee & { addresses?: EmployeeAddress[] }>,
    viewerRole: ViewerRole,
    viewerEmployeeId?: string,
  ): Array<Employee & { addresses?: EmployeeAddress[] }> {
    return employees.map(emp => this.maskEmployeeWithAddresses(emp, viewerRole, viewerEmployeeId));
  }

  canViewFullData(
    viewerRole: ViewerRole,
    viewerEmployeeId?: string,
    targetEmployeeId?: string,
  ): boolean {
    if (viewerRole === ViewerRole.ADMIN) {
      return false;
    }
    return viewerRole === ViewerRole.EMPLOYEE && viewerEmployeeId === targetEmployeeId;
  }
}
