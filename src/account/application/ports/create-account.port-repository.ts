import { Account } from '../../domain/account';
import { AccountReadModel } from '../../domain/read-models/account.read-models';

export abstract class CreateAccountPortRepository {
  abstract save(account: Account): Promise<AccountReadModel>;
}
