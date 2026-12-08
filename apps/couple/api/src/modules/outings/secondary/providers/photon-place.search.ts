import { Injectable } from '@nestjs/common';
import {
    type PlaceLocation,
    PlaceSearch,
    type PlaceSuggestion,
} from '@cocooning/couple-server-business-logic/outings';
import { Logger } from '@cocooning/shared-kernel/ports';
import type { FetchFunction } from '../../../../web-reading';
import {
    PhotonAnswerSchema,
    type PhotonFeature,
    locationOf,
    placesOf,
} from './photon-place';
import {
    type PhotonSettings,
    errorNameOf,
    photonSearchUrl,
    unavailable,
} from './photon-request';

const LOCATE_RESULT_LIMIT = 1;

// R9, decision 0069: Photon accepts a search while typing, Nominatim does not. Only the configured address is called.
// A failure is logged by its kind or status, never the text nor the places (core.md rule 33).
@Injectable()
export class PhotonPlaceSearch extends PlaceSearch {
    constructor(
        private readonly settings: PhotonSettings,
        private readonly logger: Logger,
        private readonly fetchFunction: FetchFunction = fetch,
    ) {
        super();
    }

    override async search(
        query: string,
    ): Promise<ReadonlyArray<PlaceSuggestion>> {
        return placesOf(
            await this.featuresOf(query, this.settings.resultLimit),
        );
    }

    // R15, decision 0071: one result is enough to place an address.
    override async locate(address: string): Promise<PlaceLocation | null> {
        return locationOf(await this.featuresOf(address, LOCATE_RESULT_LIMIT));
    }

    private async featuresOf(
        query: string,
        limit: number,
    ): Promise<ReadonlyArray<PhotonFeature>> {
        const parsed = PhotonAnswerSchema.safeParse(
            await this.fetchAnswer(query, limit),
        );
        if (parsed.success) return parsed.data.features;
        this.logger.warn('Photon answer refused', {});
        throw unavailable();
    }

    private async fetchAnswer(query: string, limit: number): Promise<unknown> {
        const response = await this.request(query, limit);
        if (!response.ok) {
            await response.body?.cancel();
            this.logger.warn('Photon request refused', {
                statusCode: response.status,
            });
            throw unavailable();
        }
        try {
            return await response.json();
        } catch (error) {
            return this.failed(error);
        }
    }

    private async request(query: string, limit: number): Promise<Response> {
        try {
            return await this.fetchFunction(
                photonSearchUrl(this.settings, query, limit),
                {
                    headers: {
                        'accept': 'application/json',
                        'user-agent': this.settings.userAgent,
                    },
                    signal: AbortSignal.timeout(this.settings.timeoutMs),
                },
            );
        } catch (error) {
            return this.failed(error);
        }
    }

    private failed(error: unknown): never {
        this.logger.warn('Photon request failed', {
            errorName: errorNameOf(error),
        });
        throw unavailable();
    }
}
