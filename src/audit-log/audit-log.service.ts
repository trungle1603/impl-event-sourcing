import { Injectable } from '@nestjs/common';
import { EventEnvelope, IEvent } from '@ocoda/event-sourcing';

@Injectable()
export class AuditLogService {
  record(envelope: EventEnvelope<IEvent>) {
    console.log(envelope);
  }
}
