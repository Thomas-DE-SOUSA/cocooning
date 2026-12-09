import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    GroceryProductsGateway,
    type GroceryRefusal,
} from '@cocooning/couple-client-business-logic/groceries';
import {
    type CreateGroceryProductRequest,
    CreateGroceryProductRequestSchema,
    type EditGroceryProductRequest,
    EditGroceryProductRequestSchema,
} from '@cocooning/couple-contract/groceries';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { GroceriesEndpoints } from '../endpoints/groceries.endpoints';
import { GroceriesRequest } from './groceries-request';
import { asGroceryProduct, asNothing } from './groceries.responses';
import { groceryRequestOutsideContract } from './outside-contract';

const { POST, PUT, DELETE } = HttpMethodEnum;

export class ApiGroceryProductsGateway extends GroceryProductsGateway {
    private readonly request: GroceriesRequest;

    constructor(
        private readonly endpoints: GroceriesEndpoints,
        httpConfig: HttpRequestConfig<GroceryRefusal>,
        getSessionToken: SessionTokenProvider,
    ) {
        super();
        this.request = new GroceriesRequest(
            httpConfig,
            getSessionToken,
            groceryRequestOutsideContract('Grocery product'),
        );
    }

    override create(request: CreateGroceryProductRequest) {
        const valid = CreateGroceryProductRequestSchema.safeParse(request);
        const url = this.endpoints.products;
        return this.request.sendValid(POST, url, valid, asGroceryProduct);
    }

    // R7: the name and the aisle, both sent again.
    override edit(productId: string, request: EditGroceryProductRequest) {
        const valid = EditGroceryProductRequestSchema.safeParse(request);
        const url = this.endpoints.product(productId);
        return this.request.sendValid(PUT, url, valid, asGroceryProduct);
    }

    override delete(productId: string) {
        const url = this.endpoints.product(productId);
        return this.request.send(DELETE, url, null, asNothing);
    }
}
