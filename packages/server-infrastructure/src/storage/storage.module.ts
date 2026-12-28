import {
    type DynamicModule,
    type FactoryProvider,
    Global,
    Module,
} from '@nestjs/common';
import { FileStorage, Logger } from '@cocooning/shared-kernel/ports';
import { LocalDiskFileStorage } from './local-disk-file-storage';
import { PhotoShrinkingFileStorage } from './photo-shrinking-file-storage';

export type StorageOptions = {
    readonly rootDirectory: string;
};

export type StorageModuleAsyncOptions = Pick<
    FactoryProvider<StorageOptions>,
    'inject' | 'useFactory'
>;

const STORAGE_OPTIONS = Symbol('STORAGE_OPTIONS');

// Decision 0027: files on the disk of the VM, under a root directory the API reads from its configuration; every photo
// is shrunk on its way there (platform decision 0024). Logger comes from the global LoggerModule.
@Global()
@Module({})
export class StorageModule {
    static forRootAsync(options: StorageModuleAsyncOptions): DynamicModule {
        return {
            module: StorageModule,
            providers: [
                { provide: STORAGE_OPTIONS, ...options },
                {
                    provide: FileStorage,
                    inject: [STORAGE_OPTIONS, Logger],
                    useFactory: (
                        { rootDirectory }: StorageOptions,
                        logger: Logger,
                    ) =>
                        new PhotoShrinkingFileStorage(
                            new LocalDiskFileStorage(rootDirectory),
                            logger,
                        ),
                },
            ],
            exports: [FileStorage],
        };
    }
}
