import { DynamicModule, Module, Type } from '@nestjs/common';
import {
  EventEnvelope,
  EventSubscriber,
  IEvent,
  IEventSubscriber,
} from '@ocoda/event-sourcing';
import { AuditLogService } from './audit-log.service';

function createAuditSubscriber<TEvent extends IEvent>(eventClass: IEvent) {
  @EventSubscriber(eventClass)
  class AuditSubscriber implements IEventSubscriber {
    constructor(private readonly auditService: AuditLogService) {}

    handle(envelope: EventEnvelope<TEvent>) {
      return this.auditService.record(envelope);
    }
  }
  return AuditSubscriber as Type<AuditSubscriber>;
}

@Module({})
export class AuditLogModule {
  static forRoot(events: Type<IEvent>[]): DynamicModule {
    const subscribers = events.map((event) => createAuditSubscriber(event));

    return {
      module: AuditLogModule,
      providers: [AuditLogService, ...subscribers],
      exports: [AuditLogService],
    };
  }
}
