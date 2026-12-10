import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { AN_URGENT_ALERT_RESPONSE } from '@cocooning/couple-client-business-logic/testing';
import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { createCoupleRefusalHttpConfig } from '../../couple-refusal-http-config';
import { resolveMessagingEndpoints } from '../endpoints/messaging.endpoints';
import {
    ACCEPT,
    SESSION_COOKIE,
} from './__tests__/messaging-gateway-test.context';
import { ApiUrgentAlertGateway } from './api-urgent-alert.gateway';

const aGateway = (token: string | null = 'session-token-1') =>
    new ApiUrgentAlertGateway(
        resolveMessagingEndpoints('http://api.test'),
        createCoupleRefusalHttpConfig(5000),
        () => Promise.resolve(token),
    );

const aRefusal = (
    status: number,
    code: string,
    context: Record<string, number> | null,
) => JSON.stringify({ status, code, message: 'Refused', context });

describe('Feature: the PWA sends the urgent alert through the API (R19, R20)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('sends it with POST and the session cookie, and reads the phones reached', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(AN_URGENT_ALERT_RESPONSE));
        await expect(aGateway().sendUrgentAlert()).resolves.toEqual(
            ok(AN_URGENT_ALERT_RESPONSE),
        );
        expect(fakeFetch.calls).toEqual([
            {
                url: 'http://api.test/urgent-alerts',
                method: 'POST',
                headers: { ...ACCEPT, ...SESSION_COOKIE },
                body: null,
            },
        ]);
    });

    it('refuses an answer outside the contract', async () => {
        fakeFetch.givenResponse(200, JSON.stringify({ deliveredCount: -1 }));
        const result = await aGateway().sendUrgentAlert();
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.INVALID_RESPONSE,
        );
    });

    it('keeps the seconds left of an alert sent too soon', async () => {
        const code = MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON;
        fakeFetch.givenResponse(429, aRefusal(429, code, { secondsLeft: 4 }));
        await expect(aGateway().sendUrgentAlert()).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.UNKNOWN,
                message: 'Refused',
                backendCode: code,
                context: { secondsLeft: 4 },
            }),
        );
    });

    it('returns UNAUTHORIZED without a session and without calling the API', async () => {
        const result = await aGateway(null).sendUrgentAlert();
        expect(result.success === false && result.error).toEqual(
            expect.objectContaining({
                code: ApiErrorCodeEnum.UNAUTHORIZED,
                context: null,
            }),
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
