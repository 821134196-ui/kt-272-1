import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthModule } from '@giftbox/auth';
import { GiftboxConfigModule } from '@giftbox/giftbox-config';
import { EmployeeAddressModule } from '@giftbox/employee-address';
import { EnterpriseOrderModule } from '@giftbox/enterprise-order';
import { ApprovalModule } from '@giftbox/approval';
import { ShipmentModule } from '@giftbox/shipment';
import { SupplierModule } from '@giftbox/supplier';
import { FinanceModule } from '@giftbox/finance';
import { AfterSalesModule } from '@giftbox/after-sales';
import { AppController } from './app.controller';
import { RequestLoggerMiddleware } from './middleware/request-logger.middleware';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'giftbox-platform-secret-key',
      signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN as any) || '24h' },
    }),
    AuthModule,
    GiftboxConfigModule,
    EmployeeAddressModule,
    EnterpriseOrderModule,
    ApprovalModule,
    ShipmentModule,
    SupplierModule,
    FinanceModule,
    AfterSalesModule,
  ],
  controllers: [AppController],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
