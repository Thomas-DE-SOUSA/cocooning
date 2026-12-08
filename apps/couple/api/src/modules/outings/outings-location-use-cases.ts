import type { FactoryProvider } from '@nestjs/common';
import {
    OutingPositionLookupService,
    PlaceSearch,
} from '@cocooning/couple-server-business-logic/outings';
import { Logger } from '@cocooning/shared-kernel/ports';

// R15, decision 0071: a provider of its own, for a logger of its own; created and edited dates are looked up by it.
export const outingPositionLookupProvider: FactoryProvider<OutingPositionLookupService> =
    {
        provide: OutingPositionLookupService,
        inject: [PlaceSearch, Logger],
        useFactory: (placeSearch: PlaceSearch, logger: Logger) => {
            logger.setContext(OutingPositionLookupService.name);
            return new OutingPositionLookupService(placeSearch, logger);
        },
    };
