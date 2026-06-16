import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@giftbox/common';
import { HealthCheckResponse } from './api-contracts';

@Controller()
@ApiTags('System')
export class AppController {
  @Get('health')
  @ApiOperation({ summary: '健康检查' })
  @ApiResponse({ status: 200 })
  getHealth(): HealthCheckResponse {
    return {
      status: 'UP',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      services: {
        database: 'UP',
        redis: 'UP',
        storage: 'UP',
      },
    };
  }

  @Get('api/health')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '认证健康检查' })
  getAuthHealth(): HealthCheckResponse {
    return this.getHealth();
  }

  @Get('api/info')
  @ApiOperation({ summary: '获取平台信息' })
  getPlatformInfo() {
    return {
      name: '企业年节福利礼盒平台',
      version: '1.0.0',
      description: '企业年节福利礼盒定制与分发平台',
      features: [
        '礼盒模板与内容物管理',
        '搭配规则与价格联动',
        '员工批量导入与地址管理',
        '隐私脱敏与权限控制',
        '企业订单与审批流程',
        '分批发货与物流跟踪',
        '供应商接单与生产管理',
        '财务对账与部门分摊',
        '售后签收与退换货',
      ],
      endpoints: {
        admin: '/api/admin/*',
        employee: '/api/employee/*',
        supplier: '/api/supplier/*',
        public: '/api/public/*',
        auth: '/api/auth/*',
      },
    };
  }
}
