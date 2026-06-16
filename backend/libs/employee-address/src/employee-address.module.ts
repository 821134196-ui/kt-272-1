import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from './entities/employee.entity';
import { EmployeeAddress } from './entities/employee-address.entity';
import { EmployeeBatchImport } from './entities/employee-batch-import.entity';
import { EmployeeImportService } from './services/employee-import.service';
import { AddressValidatorService } from './services/address-validator.service';
import { EmployeeQuotaService } from './services/employee-quota.service';
import { PrivacyService } from './services/privacy-service';
import { EmployeeAdminController } from './controllers/employee-admin.controller';
import { EmployeeSelfController } from './controllers/employee-self.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Employee,
      EmployeeAddress,
      EmployeeBatchImport,
    ]),
  ],
  controllers: [EmployeeAdminController, EmployeeSelfController],
  providers: [
    EmployeeImportService,
    AddressValidatorService,
    EmployeeQuotaService,
    PrivacyService,
  ],
  exports: [
    EmployeeImportService,
    AddressValidatorService,
    EmployeeQuotaService,
    PrivacyService,
    TypeOrmModule.forFeature([
      Employee,
      EmployeeAddress,
      EmployeeBatchImport,
    ]),
  ],
})
export class EmployeeAddressModule {}
