import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountModule } from './account/application/account.module';
import { dbConfig } from './config/db.config';
import { ElkModule } from './elk/elk.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        return {
          ...dbConfig,
          autoLoadEntities: true,
          synchronize: true,
          logging: true,
        };
      },
    }),

    AccountModule,

    ElkModule.forRoot({
      host: 'localhost',
      port: 5000,
    }),
  ],
})
export class AppModule {}
