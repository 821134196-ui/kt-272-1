import { DocumentBuilder, SwaggerCustomOptions } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Giftbox Platform API')
  .setDescription('企业年节福利礼盒定制与分发平台 API 文档')
  .setVersion('1.0.0')
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'JWT 认证',
      in: 'header',
    },
    'Bearer',
  )
  .addTag('系统', '系统相关接口')
  .addTag('认证', '用户认证相关接口')
  .addTag('审批管理', '审批流程管理接口')
  .addTag('员工端-签收管理', '员工端签收相关接口')
  .addTag('管理端-售后管理', '管理员端售后管理接口')
  .addTag('礼盒配置', '礼盒模板、商品、组合规则配置')
  .addTag('员工地址管理', '员工地址信息管理')
  .addTag('企业订单', '企业订单管理')
  .addTag('发货管理', '发货、物流、库存管理')
  .addTag('供应商管理', '供应商、生产计划管理')
  .addTag('财务管理', '发票、对账、成本分摊管理')
  .setContact('Giftbox Team', '', 'support@giftbox.com')
  .setLicense('MIT', 'https://opensource.org/licenses/MIT')
  .build();

export const swaggerCustomOptions: SwaggerCustomOptions = {
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    showRequestHeaders: true,
    tagsSorter: 'alpha',
    operationsSorter: 'alpha',
  },
  customSiteTitle: 'Giftbox API Docs',
  customCss: `
    .swagger-ui .topbar { background-color: #1e3a8a; }
    .swagger-ui .topbar .download-url-wrapper { display: none; }
    .swagger-ui .scheme-container { display: none; }
  `,
};
