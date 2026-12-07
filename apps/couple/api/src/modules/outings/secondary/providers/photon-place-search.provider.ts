import type { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PlaceSearch } from '@cocooning/couple-server-business-logic/outings';
import { Logger } from '@cocooning/shared-kernel/ports';
import type { Environment } from '../../../../env';
import { PhotonPlaceSearch } from './photon-place.search';

// Address, bound in time, number of places, User-Agent and bias of Photon come from the configuration (decision 0069).
export const photonPlaceSearchProvider: FactoryProvider<PlaceSearch> = {
    provide: PlaceSearch,
    inject: [ConfigService, Logger],
    useFactory: (config: ConfigService<Environment, true>, logger: Logger) => {
        logger.setContext(PhotonPlaceSearch.name);
        const setting = <K extends keyof Environment>(name: K) =>
            config.getOrThrow(name, { infer: true });
        return new PhotonPlaceSearch(
            {
                baseUrl: setting('PLACE_SEARCH_PHOTON_URL'),
                timeoutMs: setting('PLACE_SEARCH_TIMEOUT_MS'),
                resultLimit: setting('PLACE_SEARCH_RESULT_LIMIT'),
                userAgent: setting('PLACE_SEARCH_USER_AGENT'),
                biasLatitude: setting('PLACE_SEARCH_BIAS_LATITUDE'),
                biasLongitude: setting('PLACE_SEARCH_BIAS_LONGITUDE'),
            },
            logger,
        );
    },
};
