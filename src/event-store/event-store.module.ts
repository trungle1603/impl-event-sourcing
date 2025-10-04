import { DynamicModule, Module, Type } from '@nestjs/common';
import {
  AggregateRoot,
  EventSourcingModule,
  EventSourcingModuleAsyncOptions,
  EventSourcingModuleOptions,
  EventStoreConfig,
  SnapshotStoreConfig,
} from '@ocoda/event-sourcing';
import {
  MariaDBEventStore,
  MariaDBSnapshotStore,
} from '@ocoda/event-sourcing-mariadb';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { dbConfig } from '../config/db.config';
import { ElkModule } from '../elk/elk.module';
import { EVENT_STORE_CONFIG } from './event-store.constant';
import { EventStoreService } from './event-store.service';
import { IEventStoreConfigOptions } from './event-store.type';

type IEventStoreForRootConfigOptions<
  TEventStoreConfig extends EventStoreConfig,
  TSnapshotStoreConfig extends SnapshotStoreConfig,
> = EventSourcingModuleAsyncOptions<TEventStoreConfig, TSnapshotStoreConfig>;

type IEventStoreUseFactoryConfigOptions<
  TEventStoreConfig extends EventStoreConfig,
  TSnapshotStoreConfig extends SnapshotStoreConfig = any,
  TDomain extends Type<AggregateRoot> = any,
> = EventSourcingModuleOptions<TEventStoreConfig, TSnapshotStoreConfig> &
  IEventStoreConfigOptions<TDomain>;

@Module({
  providers: [EventStoreService],
  exports: [EventStoreService],
})
export class EventStoreModule {
  static register<
    TEventStoreConfig extends EventStoreConfig,
    TSnapshotStoreConfig extends SnapshotStoreConfig = any,
    TDomain extends Type<AggregateRoot> = any,
  >(
    config: IEventStoreUseFactoryConfigOptions<
      TEventStoreConfig,
      TSnapshotStoreConfig,
      TDomain
    >,
    forRootAsyncOptions: IEventStoreForRootConfigOptions<
      TEventStoreConfig,
      TSnapshotStoreConfig
    > = {},
  ): DynamicModule {
    const {
      events,
      eventStore,
      snapshotStore,
      poolName,
      domainCls,
      threshold,
    } = config;

    return {
      module: EventStoreModule,
      imports: [
        EventSourcingModule.forRootAsync({
          ...forRootAsyncOptions,
          useFactory: () => ({
            events: events,
            eventStore: eventStore ?? {
              driver: MariaDBEventStore,
              ...dbConfig,
              useDefaultPool: false,
            },
            snapshotStore: snapshotStore ?? {
              driver: MariaDBSnapshotStore,
              ...dbConfig,
              useDefaultPool: false,
            },
          }),
        }),

        ElkModule.forFeature({ context: `${poolName}-events` }),
        AuditLogModule.forRoot(events),
      ],
      providers: [
        {
          provide: EVENT_STORE_CONFIG,
          useValue: {
            domainCls,
            poolName,
            threshold,
          } as IEventStoreConfigOptions<TDomain>,
        },
      ],
      exports: [EventSourcingModule],
    };
  }
}
