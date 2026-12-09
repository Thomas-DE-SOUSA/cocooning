import {
    type HttpMethod,
    type HttpRequestConfig,
    httpRequest,
} from '@cocooning/client-infrastructure/shared/http';
import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import { fail, type Result } from '@cocooning/shared-kernel/utils';
import {
    type SessionTokenProvider,
    sessionHeaders,
} from '../../session/session-headers';

export type GroceryResponseParser<T> = (
    result: Result<unknown, GroceryRefusal>,
    config: HttpRequestConfig<GroceryRefusal>,
) => Result<T, GroceryRefusal>;

type ValidatedRequest =
    | { readonly success: true; readonly data: unknown }
    | { readonly success: false };

// The calls of the groceries gateways, sent on behalf of the signed-in partner (decision 0036), their refusals with
// their context.
export class GroceriesRequest {
    constructor(
        private readonly httpConfig: HttpRequestConfig<GroceryRefusal>,
        private readonly getSessionToken: SessionTokenProvider,
        private readonly outsideContract: GroceryRefusal,
    ) {}

    // A request outside its contract never reaches the API.
    sendValid<T>(
        method: HttpMethod,
        url: string,
        valid: ValidatedRequest,
        parse: GroceryResponseParser<T>,
    ): Promise<Result<T, GroceryRefusal>> {
        if (!valid.success) return Promise.resolve(fail(this.outsideContract));
        return this.send(method, url, valid.data, parse);
    }

    async send<T>(
        method: HttpMethod,
        url: string,
        body: unknown,
        parse: GroceryResponseParser<T>,
    ): Promise<Result<T, GroceryRefusal>> {
        const headers = await sessionHeaders(this.getSessionToken);
        if (!headers.success) {
            return fail({ ...headers.error, context: null });
        }
        const result = await httpRequest(
            { url, method, body, headers: headers.value },
            this.httpConfig,
        );
        return parse(result, this.httpConfig);
    }
}
