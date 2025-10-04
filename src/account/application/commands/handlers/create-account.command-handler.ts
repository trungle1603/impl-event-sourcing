import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@ocoda/event-sourcing';
import { randomUUID } from 'crypto';
import { Account } from '../../../domain/account';
import { AccountCreatedEvent } from '../../../domain/events/account-created.event';
import { AccountReadModel } from '../../../domain/read-models/account.read-models';
import { AccountEmail } from '../../../domain/value-objects/account-email.value-object';
import { AccountId } from '../../../domain/value-objects/account-id.value-object';
import { AccountMapper } from '../../../infrastructure/persistence/mappers/account.mapper';
import { CreateAccountPortRepository } from '../../ports/create-account.port-repository';
import { CreateAccountCommand } from '../create-account.command';

@CommandHandler(CreateAccountCommand)
export class CreateAccountCommandHandler implements ICommandHandler {
  private readonly logger = new Logger(CreateAccountCommandHandler.name);

  constructor(
    private readonly createAccountRepository: CreateAccountPortRepository,
  ) {}

  async execute(command: CreateAccountCommand): Promise<AccountReadModel> {
    this.logger.debug(
      `Processing "${CreateAccountCommand.name}": ${JSON.stringify(command)}`,
    );

    const account = new Account();
    account.id = AccountId.from(randomUUID());
    account.email = AccountEmail.from(command.email);
    account.password = command.password;

    account.applyEvent(
      new AccountCreatedEvent(account.id, account.email, account.password),
    );

    const accountSaved = await this.createAccountRepository.save(account);
    return AccountMapper.toReadModel(accountSaved);
  }
}
