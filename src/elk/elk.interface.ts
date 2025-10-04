import { FactoryProvider, ModuleMetadata } from '@nestjs/common';

export interface ElkModuleOptions {
  host: string;
  port: number;
}

export interface ElkFeatureOptions {
  context: string;
}

export interface ElkModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  inject?: FactoryProvider['inject'];
  useFactory: (...args: any[]) => Promise<ElkModuleOptions> | ElkModuleOptions;
}
