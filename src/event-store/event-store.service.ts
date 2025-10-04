/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Inject,
  Injectable,
  OnApplicationBootstrap,
  Type,
} from '@nestjs/common';
import {
  AggregateRoot,
  EventStore,
  EventStream,
  Id,
  SnapshotEnvelope,
  SnapshotStore,
  SnapshotStream,
} from '@ocoda/event-sourcing';
import { ElkService } from '../elk/elk.service';
import { EVENT_STORE_CONFIG } from './event-store.constant';
import type { IEventStoreConfigOptions } from './event-store.type';

@Injectable()
export class EventStoreService<TDomain extends AggregateRoot>
  implements OnApplicationBootstrap
{
  private poolName: string;
  private domainCls: Type<TDomain>;
  private threshold: number;
  private logger: ElkService;

  constructor(
    @Inject(EVENT_STORE_CONFIG)
    private readonly config: IEventStoreConfigOptions<Type<TDomain>>,
    private readonly eventStore: EventStore,
    private readonly snapshotStore: SnapshotStore,
    private readonly elkService: ElkService,
  ) {
    this.poolName = this.config.poolName;
    this.domainCls = this.config.domainCls;
    this.threshold = this.config?.threshold ?? 5;
    this.logger = this.elkService;
  }

  async onApplicationBootstrap() {
    await Promise.all([
      this.eventStore.ensureCollection(this.poolName),
      this.snapshotStore.ensureCollection(this.poolName),
    ]);
  }

  async getById(id: Id | string): Promise<TDomain> {
    const idValueObject = id instanceof Id ? id : Id.from(id);
    const domain = new this.domainCls();
    domain.version = 1;

    // 1. Get snapshot stream
    const snapshotStream = SnapshotStream.for(this.domainCls, idValueObject);
    // 2. Load latest snapshot if exists
    const snapshotEnvelope = await this.snapshotStore.getLastEnvelope(
      snapshotStream,
      this.poolName,
    );
    if (snapshotEnvelope) {
      domain.version = snapshotEnvelope.metadata.version;

      const snapshot = await this.snapshotStore.getLastSnapshot(
        snapshotStream,
        this.poolName,
      );
      if (snapshot) {
        for (const key in snapshot) {
          if (!Object.hasOwn(snapshot, key)) continue;
          domain[key] = snapshot[key];
        }
      }
    }

    const eventStream = EventStream.for<AggregateRoot>(domain, idValueObject);
    const eventCursor = this.eventStore.getEvents(eventStream, {
      fromVersion: domain.version,
      pool: this.poolName,
    });

    await domain.loadFromHistory(eventCursor);
    // Need a serializer to transform plain object to TDomain
    return domain as unknown as TDomain;
  }

  // Need a serializer to transform plain object to TDomain
  async save(domain: TDomain & { id: string | Id }): Promise<void> {
    const { id } = domain;
    const idValueObject = id instanceof Id ? id : Id.from(id);
    const events = domain.commit();

    // Persist events
    const eventStream = EventStream.for<AggregateRoot>(
      this.domainCls,
      idValueObject,
    );
    const eventEnvelopes = await this.eventStore.appendEvents(
      eventStream,
      domain.version,
      events,
      this.poolName,
    );
    if (!eventEnvelopes.length) return; // Nothing saved, just passthrough

    // Push to ELK
    for (const eventEnvelope of eventEnvelopes) {
      this.logger.indexEvent(eventEnvelope);
    }

    // Get last snapshot (if any)
    const snapshotStream = SnapshotStream.for(this.domainCls, idValueObject);
    const snapshotEnvelope = (await this.snapshotStore.getLastEnvelope(
      snapshotStream,
      this.poolName,
    )) as SnapshotEnvelope<AggregateRoot>;
    const lastVersion = snapshotEnvelope?.metadata?.version ?? 1;

    // Check snapshot policy based on the last appended event
    const lastEventEnvelope = eventEnvelopes[eventEnvelopes.length - 1];
    const lastEventVersion = lastEventEnvelope.metadata?.version ?? 1;
    if (
      lastEventEnvelope &&
      this.shouldSnapshot(lastEventVersion, lastVersion)
    ) {
      const lastEventPayload =
        lastEventVersion === 1
          ? lastEventEnvelope.payload
          : await this.getById(lastEventEnvelope.metadata.aggregateId);

      await this.snapshotStore.appendSnapshot(
        snapshotStream,
        domain.version,
        lastEventPayload,
        this.poolName,
      );
    }
  }

  private shouldSnapshot(
    lastEventVersion: number,
    lastSnapshotVersion: number,
  ): boolean {
    if (lastEventVersion === 1) return true;

    return lastEventVersion + 1 - lastSnapshotVersion >= this.threshold;
  }
}
