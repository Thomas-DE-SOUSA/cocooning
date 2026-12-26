import {
    type MiddlewareConsumer,
    Module,
    type NestModule,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { PrismaModule } from '@cocooning/couple-prisma/nest';
import { CryptoModule } from '@cocooning/server-infrastructure/crypto';
import { ClockModule } from '@cocooning/server-infrastructure/date-time';
import { IdentifierModule } from '@cocooning/server-infrastructure/identifier';
import { LoggerModule } from '@cocooning/server-infrastructure/logging';
import { MessagingModule } from '@cocooning/server-infrastructure/messaging';
import {
    EXCEPTION_STATUS_TABLE,
    type ExceptionStatusTable,
    HttpExceptionFilter,
    RequestIdMiddleware,
    RequestTimingMiddleware,
} from '@cocooning/server-infrastructure/nest';
import { StorageModule } from '@cocooning/server-infrastructure/storage';
import { Logger } from '@cocooning/shared-kernel/ports';
import cookieParser from 'cookie-parser';
import { loggerOptionsFactory } from './config/logger-options.factory';
import { prismaOptionsFactory } from './config/prisma-options.factory';
import { storageOptionsFactory } from './config/storage-options.factory';
import { validateEnvironment } from './env';
import { EXCEPTION_STATUSES } from './exception-statuses';
import { HealthModule } from './health/health.module';
import { AgendaModule } from './modules/agenda';
import { AuthenticationModule, SessionGuard } from './modules/authentication';
// Aliased: MessagingModule of server-infrastructure already provides the EventPublisher port.
import { MessagingModule as MessagingContextModule } from './modules/messaging';
import { GroceriesModule } from './modules/groceries';
import { NotesModule } from './modules/notes';
import { OutingsModule } from './modules/outings';
import { PairingModule } from './modules/pairing';
import { WishlistModule } from './modules/wishlist';

const EVERY_ROUTE = '{*path}';

// Guards, filter and middleware are declared here, never in main.ts: the E2E app imports this module and runs the production chain.
@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
        LoggerModule.forRootAsync(loggerOptionsFactory),
        PrismaModule.forRootAsync(prismaOptionsFactory),
        ClockModule,
        IdentifierModule,
        CryptoModule,
        MessagingModule,
        StorageModule.forRootAsync(storageOptionsFactory),
        AuthenticationModule,
        HealthModule,
        PairingModule,
        NotesModule,
        AgendaModule,
        MessagingContextModule,
        WishlistModule,
        OutingsModule,
        GroceriesModule,
    ],
    providers: [
        { provide: APP_GUARD, useClass: SessionGuard },
        { provide: EXCEPTION_STATUS_TABLE, useValue: EXCEPTION_STATUSES },
        {
            provide: APP_FILTER,
            inject: [EXCEPTION_STATUS_TABLE, Logger],
            useFactory: (table: ExceptionStatusTable, logger: Logger) =>
                new HttpExceptionFilter(table, logger),
        },
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer): void {
        consumer
            .apply(cookieParser(), RequestIdMiddleware, RequestTimingMiddleware)
            .forRoutes(EVERY_ROUTE);
    }
}
