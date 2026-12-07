import { Injectable } from '@nestjs/common';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OutingsException,
    PlaceSearch,
    type PlaceSuggestion,
} from '@cocooning/couple-server-business-logic/outings';
import { Logger } from '@cocooning/shared-kernel/ports';
import type { FetchFunction } from '../../../../web-reading';
import { PhotonAnswerSchema, placesOf } from './photon-place';

export type PhotonSettings = {
    readonly baseUrl: string;
    readonly timeoutMs: number;
    readonly resultLimit: number;
    readonly userAgent: string;
    readonly biasLatitude: number;
    readonly biasLongitude: number;
};

const SEARCH_PATH = '/api/';
const LANGUAGE = 'fr';

const unavailable = (): OutingsException =>
    new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
        message: 'Place search unavailable',
    });

// A timeout of AbortSignal is a DOMException, and the JSON parser may throw from another realm: read the name alone.
const errorNameOf = (error: unknown): string =>
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    typeof error.name === 'string'
        ? error.name
        : 'unknown';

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
        const parsed = PhotonAnswerSchema.safeParse(
            await this.fetchAnswer(query),
        );
        if (parsed.success) return placesOf(parsed.data.features);
        this.logger.warn('Photon answer refused', {});
        throw unavailable();
    }

    private async fetchAnswer(query: string): Promise<unknown> {
        const response = await this.request(query);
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

    private async request(query: string): Promise<Response> {
        try {
            return await this.fetchFunction(this.searchUrl(query), {
                headers: {
                    'accept': 'application/json',
                    'user-agent': this.settings.userAgent,
                },
                signal: AbortSignal.timeout(this.settings.timeoutMs),
            });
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

    private searchUrl(query: string): URL {
        const url = new URL(SEARCH_PATH, this.settings.baseUrl);
        url.search = new URLSearchParams({
            q: query,
            limit: String(this.settings.resultLimit),
            lang: LANGUAGE,
            lat: String(this.settings.biasLatitude),
            lon: String(this.settings.biasLongitude),
        }).toString();
        return url;
    }
}
