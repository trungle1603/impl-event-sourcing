import { DynamicModule, Module, Provider } from '@nestjs/common';
import { ElkClient } from './elk.client';
import { ELK_FEATURE_OPTIONS, ELK_OPTIONS } from './elk.constant';
import {
  ElkFeatureOptions,
  ElkModuleAsyncOptions,
  ElkModuleOptions,
} from './elk.interface';
import { ElkService } from './elk.service';

@Module({})
export class ElkModule {
  static forRoot(options: ElkModuleOptions): DynamicModule {
    const elkOptionsProvider: Provider = {
      provide: ELK_OPTIONS,
      useValue: options,
    };

    return {
      global: true,
      module: ElkModule,
      providers: [elkOptionsProvider, ElkClient],
      exports: [ElkClient],
    };
  }

  static forRootAsync(options: ElkModuleAsyncOptions): DynamicModule {
    const asyncProvider: Provider = {
      provide: ELK_OPTIONS,
      useFactory: options.useFactory,
      inject: options.inject || [],
    };

    return {
      global: true,
      module: ElkModule,
      imports: options.imports || [],
      providers: [asyncProvider, ElkClient],
      exports: [ElkClient],
    };
  }

  static forFeature(options: ElkFeatureOptions): DynamicModule {
    const featureProvider: Provider = {
      provide: ELK_FEATURE_OPTIONS,
      useValue: options,
    };

    return {
      module: ElkModule,
      providers: [featureProvider, ElkService],
      exports: [ElkService],
    };
  }
}
