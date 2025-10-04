import { IQueryHandler, QueryHandler } from '@ocoda/event-sourcing';
import { AccountReadModel } from '../../../domain/read-models/account.read-models';
import { GetAccountByIdPortRepository } from '../../ports/get-account-by-id.port-repository';
import { GetAccountByIdQuery } from '../get-account-by-id.query';

@QueryHandler(GetAccountByIdQuery)
export class GetAccountByIdQueryHandler implements IQueryHandler {
  constructor(
    private readonly getAccountByIdRepository: GetAccountByIdPortRepository,
  ) {}

  execute(query: GetAccountByIdQuery): Promise<AccountReadModel> {
    return this.getAccountByIdRepository.findOne(query.id);
  }
}
