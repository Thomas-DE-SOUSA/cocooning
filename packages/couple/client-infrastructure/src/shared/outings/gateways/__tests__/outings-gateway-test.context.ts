import type { HttpRequestConfig } from '@cocooning/client-infrastructure/shared/http';
import type { RecordedFetchCall } from '@cocooning/client-infrastructure/testing';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { OUTING_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/outings';
import { createCoupleHttpConfig } from '../../../couple-http-config';
import type { SessionTokenProvider } from '../../../session/session-headers';
import { resolveOutingLabelsEndpoints } from '../../endpoints/outing-labels.endpoints';
import {
    type OutingPhotosEndpoints,
    resolveOutingPhotosEndpoints,
} from '../../endpoints/outing-photos.endpoints';
import { resolveOutingsEndpoints } from '../../endpoints/outings.endpoints';
import { ApiOutingLabelsGateway } from '../api-outing-labels.gateway';
import { ApiOutingsGateway } from '../api-outings.gateway';

export const API = 'http://api.test';
export const SESSION_COOKIE = { Cookie: 'cocooning_session=session-token-1' };
export const ACCEPT = { Accept: 'application/json' };
export const JSON_BODY = { ...ACCEPT, 'Content-Type': 'application/json' };

const aSession = (token: string | null) => () => Promise.resolve(token);

export const anOutingsGateway = (
    token: string | null = 'session-token-1',
): ApiOutingsGateway =>
    new ApiOutingsGateway(
        resolveOutingsEndpoints(API),
        createCoupleHttpConfig(5000),
        aSession(token),
    );

export const anOutingLabelsGateway = (): ApiOutingLabelsGateway =>
    new ApiOutingLabelsGateway(
        resolveOutingLabelsEndpoints(API),
        createCoupleHttpConfig(5000),
        aSession('session-token-1'),
    );

type PhotoGatewayClass<T> = new (
    endpoints: OutingPhotosEndpoints,
    httpConfig: HttpRequestConfig<ApiError>,
    getSessionToken: SessionTokenProvider,
) => T;

export const anOutingPhotosGateway = <T>(Gateway: PhotoGatewayClass<T>): T =>
    new Gateway(
        resolveOutingPhotosEndpoints(API),
        createCoupleHttpConfig(5000),
        aSession('session-token-1'),
    );

export const anApiRefusal = (status: number, code: string) =>
    JSON.stringify({ status, code, message: 'Refused', context: null });

export type SentPhoto = {
    readonly fileName: string;
    readonly contentType: string;
    readonly bytes: Uint8Array;
};

// The photo field of a multipart body, as the API's multer reads it.
export async function sentPhotoOf(
    call: RecordedFetchCall | undefined,
): Promise<SentPhoto> {
    if (!(call?.body instanceof FormData))
        throw new Error('Not a FormData body');
    const file = call.body.get(OUTING_PHOTO_FORM_FIELD);
    if (!(file instanceof File)) throw new Error('No photo field');
    return {
        fileName: file.name,
        contentType: file.type,
        bytes: new Uint8Array(await file.arrayBuffer()),
    };
}
