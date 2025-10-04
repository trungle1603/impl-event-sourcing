import { IQuery } from '@ocoda/event-sourcing';

export class GetAccountByIdQuery implements IQuery {
  constructor(public id: string) {}
}
