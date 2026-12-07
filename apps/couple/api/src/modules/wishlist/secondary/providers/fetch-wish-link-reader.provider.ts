import type { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WishLinkReader } from '@cocooning/couple-server-business-logic/wishlist';
import { Logger } from '@cocooning/shared-kernel/ports';
import type { Environment } from '../../../../env';
import { GuardedFetch, PublicAddressGuard } from '../../../../web-reading';
import { FetchWishLinkReader } from './fetch-wish-link.reader';
import { WISH_LINK_FAILURES } from './wish-link-failures';

// Decision 0061: the page of a link is read within the delay of the pages of decision 0054.
export const fetchWishLinkReaderProvider: FactoryProvider<WishLinkReader> = {
    provide: WishLinkReader,
    inject: [ConfigService, Logger],
    useFactory: (config: ConfigService<Environment, true>, logger: Logger) => {
        logger.setContext(FetchWishLinkReader.name);
        const guardedFetch = new GuardedFetch(
            new PublicAddressGuard(WISH_LINK_FAILURES),
            config.getOrThrow('WEB_SEARCH_TIMEOUT_MS', { infer: true }),
            WISH_LINK_FAILURES,
        );
        return new FetchWishLinkReader(guardedFetch, logger);
    },
};
