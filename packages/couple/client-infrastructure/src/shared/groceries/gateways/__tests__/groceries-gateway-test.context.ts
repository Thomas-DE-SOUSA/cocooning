import { resolveGroceriesEndpoints } from '../../endpoints/groceries.endpoints';
import { ApiGroceryAislesGateway } from '../api-grocery-aisles.gateway';
import { ApiGroceryListsGateway } from '../api-grocery-lists.gateway';
import { ApiGroceryProductsGateway } from '../api-grocery-products.gateway';
import { createCoupleRefusalHttpConfig } from '../../../couple-refusal-http-config';

export const API = 'http://api.test';
export const SESSION_COOKIE = { Cookie: 'cocooning_session=session-token-1' };
export const ACCEPT = { Accept: 'application/json' };
export const JSON_BODY = { ...ACCEPT, 'Content-Type': 'application/json' };
export const READ = { headers: { ...ACCEPT, ...SESSION_COOKIE }, body: null };

type GatewayClass<T> = new (
    ...args: ConstructorParameters<typeof ApiGroceryListsGateway>
) => T;

const aGroceriesGateway =
    <T>(Gateway: GatewayClass<T>) =>
    (token: string | null = 'session-token-1'): T =>
        new Gateway(
            resolveGroceriesEndpoints(API),
            createCoupleRefusalHttpConfig(5000),
            () => Promise.resolve(token),
        );

export const aGroceryListsGateway = aGroceriesGateway(ApiGroceryListsGateway);
export const aGroceryProductsGateway = aGroceriesGateway(
    ApiGroceryProductsGateway,
);
export const aGroceryAislesGateway = aGroceriesGateway(ApiGroceryAislesGateway);

export const anApiRefusal = (
    status: number,
    code: string,
    context: Record<string, string | number> | null = null,
) => JSON.stringify({ status, code, message: 'Refused', context });
