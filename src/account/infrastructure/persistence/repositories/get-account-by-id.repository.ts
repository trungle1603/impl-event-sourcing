import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetAccountByIdPortRepository } from '../../../application/ports/get-account-by-id.port-repository';
import { AccountReadModel } from '../../../domain/read-models/account.read-models';
import { AccountEntity } from '../entities/account.entity';
import { AccountMapper } from '../mappers/account.mapper';

@Injectable()
export class GetAccountByIdRepository implements GetAccountByIdPortRepository {
  constructor(
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
  ) {}

  async findOne(id: string): Promise<AccountReadModel> {
    const accountEntity = await this.accountRepository.findOne({
      where: {
        id,
      },
    });
    if (!accountEntity) throw new NotFoundException();

    return AccountMapper.toReadModel(accountEntity);
  }
}
