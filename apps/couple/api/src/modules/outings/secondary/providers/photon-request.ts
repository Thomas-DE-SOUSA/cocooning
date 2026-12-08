import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsException } from '@cocooning/couple-server-business-logic/outings';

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

export const unavailable = (): OutingsException =>
    new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
        message: 'Place search unavailable',
    });

// A timeout of AbortSignal is a DOMException, and the JSON parser may throw from another realm: read the name alone.
export const errorNameOf = (error: unknown): string =>
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    typeof error.name === 'string'
        ? error.name
        : 'unknown';

// In French, biased towards the configured point (Paris), at most `limit` features.
export const photonSearchUrl = (
    settings: PhotonSettings,
    query: string,
    limit: number,
): URL => {
    const url = new URL(SEARCH_PATH, settings.baseUrl);
    url.search = new URLSearchParams({
        q: query,
        limit: String(limit),
        lang: LANGUAGE,
        lat: String(settings.biasLatitude),
        lon: String(settings.biasLongitude),
    }).toString();
    return url;
};
