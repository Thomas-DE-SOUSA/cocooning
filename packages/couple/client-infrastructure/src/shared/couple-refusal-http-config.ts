import type { HttpRequestConfig } from '@cocooning/client-infrastructure/shared/http';
import type { ApiRefusal } from '@cocooning/couple-client-business-logic/shared';
import { HttpErrorResponseSchema } from '@cocooning/couple-contract/http-error';
import { createCoupleHttpConfig } from './couple-http-config';

// The couple's HTTP configuration, keeping the context of a refusal: the product that has the name (R6 of groceries),
// the products left in an aisle (R8 of groceries), the seconds before the next urgent alert (R20 of messaging).
export function createCoupleRefusalHttpConfig(
    timeoutMs: number,
): HttpRequestConfig<ApiRefusal> {
    const couple = createCoupleHttpConfig(timeoutMs);
    return {
        timeoutMs,
        mapHttpError: (status, body) => ({
            ...couple.mapHttpError(status, body),
            context: contextOf(body),
        }),
        createNetworkError: (message) => ({
            ...couple.createNetworkError(message),
            context: null,
        }),
        createInvalidResponseError: (message) => ({
            ...couple.createInvalidResponseError(message),
            context: null,
        }),
    };
}

function contextOf(body: unknown): ApiRefusal['context'] {
    const parsed = HttpErrorResponseSchema.safeParse(body);
    if (!parsed.success) return null;
    return parsed.data.context ?? null;
}
