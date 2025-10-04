import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { AccountReadModel } from '../../../domain/read-models/account.read-models';

@Entity('account')
export class AccountEntity implements AccountReadModel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  email: string;

  @Column()
  password: string;
}
