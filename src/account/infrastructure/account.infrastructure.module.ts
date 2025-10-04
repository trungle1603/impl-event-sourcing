import { Module } from '@nestjs/common';
import { AccountPersistenceModule } from './persistence/account.persistence.module';

@Module({
  imports: [AccountPersistenceModule],
  exports: [AccountPersistenceModule],
})
export class AccountInfrastructureModule {}
