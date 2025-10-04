import { AccountReadModel } from '../../domain/read-models/account.read-models';

export abstract class GetAccountByIdPortRepository {
  abstract findOne(id: string): Promise<AccountReadModel>;
}
