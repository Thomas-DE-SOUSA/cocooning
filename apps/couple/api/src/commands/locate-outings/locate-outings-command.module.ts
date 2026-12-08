import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@cocooning/couple-prisma/nest';
import { LoggerModule } from '@cocooning/server-infrastructure/logging';
import { loggerOptionsFactory } from '../../config/logger-options.factory';
import { prismaOptionsFactory } from '../../config/prisma-options.factory';
import { validateEnvironment } from '../../env';
import {
    LOCATE_OUTINGS_PROVIDERS,
    OutingsSecondaryModule,
} from '../../modules/outings';

// R15, decision 0071: the only provider of LocateOutingsUseCase and of the read across couples; AppModule never
// imports this module, so no endpoint reaches them.
@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
        LoggerModule.forRootAsync(loggerOptionsFactory),
        PrismaModule.forRootAsync(prismaOptionsFactory),
        OutingsSecondaryModule,
    ],
    providers: [...LOCATE_OUTINGS_PROVIDERS],
})
export class LocateOutingsCommandModule {}
