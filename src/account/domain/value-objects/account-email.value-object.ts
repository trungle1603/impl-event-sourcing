import { BadRequestException } from '@nestjs/common';
import { ValueObject } from '@ocoda/event-sourcing';

export class AccountEmail extends ValueObject<{ value: string }> {
  private constructor(email: string) {
    super({ value: email });
  }

  static isValid(email: string): boolean {
    // Only allow: a-z, 0-9, ., _, -, @
    const regex = /^[a-z0-9._-]+@[a-z0-9._-]+$/;

    return regex.test(email);
  }

  static from(email: string): AccountEmail {
    const minLength = 3;
    const maxLength = 50;

    if (!email) {
      throw new BadRequestException(`Email cannot be empty`);
    }
    if (!this.isValid(email)) {
      throw new BadRequestException(`The value ${email} is not an email`);
    }
    if (email.length < minLength || email.length > maxLength) {
      throw new BadRequestException(`The length of email from 3-50 characters`);
    }

    return new AccountEmail(email);
  }
}
