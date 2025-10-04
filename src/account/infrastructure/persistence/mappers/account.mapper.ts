import { plainToInstance } from 'class-transformer';
import { Account } from '../../../domain/account';
import { AccountReadModel } from '../../../domain/read-models/account.read-models';
import { AccountEmail } from '../../../domain/value-objects/account-email.value-object';
import { AccountId } from '../../../domain/value-objects/account-id.value-object';
import { AccountEntity } from '../entities/account.entity';

export class AccountMapper {
  static toDomain(accountEntity: AccountEntity): Account {
    const account = new Account();
    account.id = AccountId.from(accountEntity.id);
    account.email = AccountEmail.from(accountEntity.email);
    account.password = accountEntity.password;

    return account;
  }

  static toPersistence(account: Account): AccountEntity {
    const accountEntity = new AccountEntity();
    accountEntity.id = account.id.props.value;
    accountEntity.email = account.email.props.value;
    accountEntity.password = account.password;

    return accountEntity;
  }

  static toReadModel(account: AccountEntity): AccountReadModel {
    return plainToInstance(AccountReadModel, account);
  }
}
