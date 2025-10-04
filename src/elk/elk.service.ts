import { Inject, Injectable, Optional } from '@nestjs/common';
import { EventEnvelope, IEvent } from '@ocoda/event-sourcing';
import { ElkClient } from './elk.client';
import { ELK_FEATURE_OPTIONS } from './elk.constant';
import type { ElkFeatureOptions } from './elk.interface';

@Injectable()
export class ElkService {
  constructor(
    private readonly client: ElkClient,

    @Optional()
    @Inject(ELK_FEATURE_OPTIONS)
    private readonly feature?: ElkFeatureOptions,
  ) {}

  indexEvent<E extends IEvent = IEvent>(envelope: EventEnvelope<E>) {
    const logEntry = {
      service: this.feature?.context || 'unknown',
      env: process.env.NODE_ENV || 'dev',
      ...envelope,
    };
    this.client.send(logEntry);
  }
}
