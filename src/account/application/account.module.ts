import { Module } from '@nestjs/common';
import { AccountInfrastructureModule } from '../infrastructure/account.infrastructure.module';
import { AccountController } from '../presenters/http/account.controller';
import { AccountService } from './account.service';
import { CreateAccountCommandHandler } from './commands/handlers/create-account.command-handler';
import { GetAccountByIdQueryHandler } from './queries/handlers/get-account-by-id.query-handler';

@Module({
  imports: [AccountInfrastructureModule],
  controllers: [AccountController],
  providers: [
    AccountService,

    // Command Handlers
    CreateAccountCommandHandler,

    // Queries Handlers
    GetAccountByIdQueryHandler,
  ],
})
export class AccountModule {}
