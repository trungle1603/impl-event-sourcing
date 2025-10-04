import { Logger } from '@nestjs/common';
import { Aggregate, AggregateRoot, EventHandler } from '@ocoda/event-sourcing';
import { AccountCreatedEvent } from './events/account-created.event';
import { AccountEmail } from './value-objects/account-email.value-object';
import { AccountId } from './value-objects/account-id.value-object';

@Aggregate({ streamName: 'account' })
export class Account extends AggregateRoot {
  public id: AccountId;
  public email: AccountEmail;
  public password: string;

  constructor() {
    super();
  }

  @EventHandler(AccountCreatedEvent)
  applyAccountCreatedEvent(event: AccountCreatedEvent) {
    Logger.debug(JSON.stringify(event), 'applyAccountCreatedEvent');
    this.id = event.id;
    this.email = event.email;
    this.password = event.password;
  }
}
