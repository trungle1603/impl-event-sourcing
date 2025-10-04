import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventStoreService } from '../../../../event-store/event-store.service';
import { CreateAccountPortRepository } from '../../../application/ports/create-account.port-repository';
import { Account } from '../../../domain/account';
import { AccountEntity } from '../entities/account.entity';
import { AccountMapper } from '../mappers/account.mapper';

@Injectable()
export class CreateAccountRepository implements CreateAccountPortRepository {
  constructor(
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,

    private readonly eventStoreService: EventStoreService<Account>,
  ) {}

  async save(account: Account): Promise<AccountEntity> {
    // Store account into project view
    const savedAccount = await this.accountRepository.save(
      AccountMapper.toPersistence(account),
    );

    // Store account into event
    await this.eventStoreService.save(account);

    return savedAccount;
  }
}
