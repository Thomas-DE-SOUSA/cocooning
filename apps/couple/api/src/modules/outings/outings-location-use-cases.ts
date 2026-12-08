import type { FactoryProvider, Provider } from '@nestjs/common';
import {
    LocateOutingsUseCase,
    OutingPositionLookupService,
    OutingRepository,
    PlaceSearch,
    PlaceSearchPacer,
    UnlocatedOutingRepository,
    UnlocatedOutingsService,
} from '@cocooning/couple-server-business-logic/outings';
import { Logger } from '@cocooning/shared-kernel/ports';
import { TimerPlaceSearchPacer } from './secondary/providers';
import { UnlocatedOutingPrismaRepository } from './secondary/repositories';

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

// Decision 0071: only the command locate-outings provides these; AppModule never does, so no route reads across couples.
export const LOCATE_OUTINGS_PROVIDERS: ReadonlyArray<Provider> = [
    outingPositionLookupProvider,
    {
        provide: UnlocatedOutingRepository,
        useClass: UnlocatedOutingPrismaRepository,
    },
    { provide: PlaceSearchPacer, useClass: TimerPlaceSearchPacer },
    {
        provide: LocateOutingsUseCase,
        inject: [
            UnlocatedOutingRepository,
            OutingRepository,
            OutingPositionLookupService,
            PlaceSearchPacer,
        ],
        useFactory: (
            unlocated: UnlocatedOutingRepository,
            repository: OutingRepository,
            lookup: OutingPositionLookupService,
            pacer: PlaceSearchPacer,
        ) =>
            new LocateOutingsUseCase(
                unlocated,
                new UnlocatedOutingsService(repository, lookup, pacer),
            ),
    },
];
