import { createCoupleHttpConfig } from '../../../couple-http-config';
import { resolveOutingLabelsEndpoints } from '../../endpoints/outing-labels.endpoints';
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

export const anApiRefusal = (status: number, code: string) =>
    JSON.stringify({ status, code, message: 'Refused', context: null });
