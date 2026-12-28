import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnvironment } from '../../env';

// Platform decision 0024: the command only needs the storage directory of the API, read and validated as the API
// reads it. No database, no route.
@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    ],
})
export class ShrinkPhotosCommandModule {}
