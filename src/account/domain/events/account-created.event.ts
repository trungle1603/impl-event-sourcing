import { Event, IEvent } from '@ocoda/event-sourcing';
import { AccountEmail } from '../../domain/value-objects/account-email.value-object';
import { AccountId } from '../value-objects/account-id.value-object';

@Event('account-created')
export class AccountCreatedEvent implements IEvent {
  constructor(
    public id: AccountId,
    public email: AccountEmail,
    public password: string,
  ) {}
}
