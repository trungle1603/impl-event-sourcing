import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventStoreModule } from '../../../event-store/event-store.module';
import { CreateAccountPortRepository } from '../../application/ports/create-account.port-repository';
import { GetAccountByIdPortRepository } from '../../application/ports/get-account-by-id.port-repository';
import { Account } from '../../domain/account';
import { AccountCreatedEvent } from '../../domain/events/account-created.event';
import { AccountEntity } from './entities/account.entity';
import { CreateAccountRepository } from './repositories/create-account.repository';
import { GetAccountByIdRepository } from './repositories/get-account-by-id.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([AccountEntity]),
    EventStoreModule.register({
      events: [AccountCreatedEvent],
      domainCls: Account,
      poolName: Account.name.toLowerCase(),
    }),
  ],
  providers: [
    {
      provide: CreateAccountPortRepository,
      useClass: CreateAccountRepository,
    },
    {
      provide: GetAccountByIdPortRepository,
      useClass: GetAccountByIdRepository,
    },
  ],
  exports: [
    EventStoreModule,
    CreateAccountPortRepository,
    GetAccountByIdPortRepository,
  ],
})
export class AccountPersistenceModule {}
