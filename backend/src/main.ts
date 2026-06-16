import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { RequestLoggerMiddleware } from './middleware/request-logger.middleware';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',') || '*',
      credentials: true,
    },
    bufferLogs: true,
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      forbidNonWhitelisted: false,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  app.use(new RequestLoggerMiddleware().use);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('企业年节福利礼盒平台 API')
    .setDescription('企业年节福利礼盒定制与分发平台接口文档')
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('Auth', '认证相关接口')
    .addTag('Giftbox', '礼盒配置相关接口')
    .addTag('Employee', '员工管理相关接口')
    .addTag('Order', '订单管理相关接口')
    .addTag('Approval', '审批相关接口')
    .addTag('Shipment', '发货相关接口')
    .addTag('Finance', '财务相关接口')
    .addTag('AfterSales', '售后相关接口')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`
==============================================================
  🚀 企业年节福利礼盒平台已启动
  📡 服务地址: http://localhost:${port}
  📖 API文档: http://localhost:${port}/api/docs
  👨‍💼 管理员端: http://localhost:5173
  👷 员工端: http://localhost:5174
  🏭 供应商端: http://localhost:5175
==============================================================
  `);
}

bootstrap().catch((err) => {
  console.error('应用启动失败:', err);
  process.exit(1);
});
