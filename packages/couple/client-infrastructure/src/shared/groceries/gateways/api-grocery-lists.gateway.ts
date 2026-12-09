import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    GroceryListsGateway,
    type GroceryRefusal,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { GroceriesEndpoints } from '../endpoints/groceries.endpoints';
import { GroceriesRequest } from './groceries-request';
import {
    asGroceryList,
    asGroceryListSummary,
    asNothing,
} from './groceries.responses';
import { groceryRequestOutsideContract } from './outside-contract';

const { GET, PUT, DELETE } = HttpMethodEnum;
const NO_BODY = null;

export class ApiGroceryListsGateway extends GroceryListsGateway {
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
            groceryRequestOutsideContract('Grocery list'),
        );
    }

    override summary() {
        const url = this.endpoints.summary;
        return this.request.send(GET, url, NO_BODY, asGroceryListSummary);
    }

    override get(kind: GroceryListKind) {
        const url = this.endpoints.list(kind);
        return this.request.send(GET, url, NO_BODY, asGroceryList);
    }

    // R2: « Il manque » in PUT, « on l'a » in DELETE of the same route, both 204.
    override markMissing(kind: GroceryListKind, productId: string) {
        const url = this.endpoints.missingProduct(kind, productId);
        return this.request.send(PUT, url, NO_BODY, asNothing);
    }

    override unmarkMissing(kind: GroceryListKind, productId: string) {
        const url = this.endpoints.missingProduct(kind, productId);
        return this.request.send(DELETE, url, NO_BODY, asNothing);
    }
}
