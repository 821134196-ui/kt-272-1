import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as path from 'path';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'giftbox_platform',
  entities: [
    path.join(__dirname, '../../libs/**/src/entities/*.entity.{ts,js}'),
  ],
  migrations: [
    path.join(__dirname, '../migrations/**/*.{ts,js}'),
  ],
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV === 'development',
  ssl: process.env.DB_SSL === 'true',
  extra: {
    max: 20,
    connectionTimeoutMillis: 3000,
  },
};

export const ormConfig = {
  ...databaseConfig,
  cli: {
    migrationsDir: 'src/migrations',
  },
};

export default ormConfig;
