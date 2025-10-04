import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@ocoda/event-sourcing';
import { Account } from '../domain/account';
import { CreateAccountCommand } from './commands/create-account.command';
import { GetAccountByIdQuery } from './queries/get-account-by-id.query';

@Injectable()
export class AccountService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  createAccount(email: string, password: string): Promise<Account> {
    return this.commandBus.execute(new CreateAccountCommand(email, password));
  }

  getAccountById(accountId: string): Promise<Account> {
    return this.queryBus.execute(new GetAccountByIdQuery(accountId));
  }
}
