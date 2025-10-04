import { ICommand } from '@ocoda/event-sourcing';

export class CreateAccountCommand implements ICommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {}
}
