import { DataSourceOptions } from 'typeorm';

export const dbConfig: DataSourceOptions & { user: string } = {
  type: 'mariadb',
  host: 'localhost',
  port: 3307,
  username: 'mariadb_admin',
  user: 'mariadb_admin',
  password: 'Admin@123',
  database: 'appdb',
};
