import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import * as net from 'net';
import { ELK_OPTIONS } from './elk.constant';
import type { ElkModuleOptions } from './elk.interface';

@Injectable()
export class ElkClient implements OnApplicationBootstrap {
  private client: net.Socket;

  constructor(
    @Inject(ELK_OPTIONS) private readonly options: ElkModuleOptions,
  ) {}

  onApplicationBootstrap() {
    this.client = new net.Socket();
    this.client.connect(this.options.port, this.options.host, () => {
      Logger.debug(
        `Connected to Logstash at ${this.options.host}:${this.options.port}`,
        ElkClient.name,
      );
    });
  }

  send<T extends object>(logEntry: T): void {
    if (!this.client) {
      throw new Error('ELK client not initialized');
    }
    this.client.write(JSON.stringify(logEntry) + '\n');
  }
}
