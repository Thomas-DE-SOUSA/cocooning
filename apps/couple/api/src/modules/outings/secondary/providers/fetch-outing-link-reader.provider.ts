import type { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OutingLinkReader } from '@cocooning/couple-server-business-logic/outings';
import { Logger } from '@cocooning/shared-kernel/ports';
import type { Environment } from '../../../../env';
import { GuardedFetch, PublicAddressGuard } from '../../../../web-reading';
import { FetchOutingLinkReader } from './fetch-outing-link.reader';
import { OUTING_LINK_FAILURES } from './outing-link-failures';

// Decision 0069: the page of a link is read within the delay of the pages of decision 0054, as for the wishes.
export const fetchOutingLinkReaderProvider: FactoryProvider<OutingLinkReader> =
    {
        provide: OutingLinkReader,
        inject: [ConfigService, Logger],
        useFactory: (
            config: ConfigService<Environment, true>,
            logger: Logger,
        ) => {
            logger.setContext(FetchOutingLinkReader.name);
            const guardedFetch = new GuardedFetch(
                new PublicAddressGuard(OUTING_LINK_FAILURES),
                config.getOrThrow('WEB_SEARCH_TIMEOUT_MS', { infer: true }),
                OUTING_LINK_FAILURES,
            );
            return new FetchOutingLinkReader(guardedFetch, logger);
        },
    };
