import { Type } from '@nestjs/common';
import { AggregateRoot } from '@ocoda/event-sourcing';

export type IEventStoreConfigOptions<TDomain extends Type<AggregateRoot>> = {
  domainCls: TDomain;
  poolName: string;
  threshold?: number;
};
