import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    GroceryAislesGateway,
    type GroceryRefusal,
} from '@cocooning/couple-client-business-logic/groceries';
import {
    type CreateGroceryAisleRequest,
    CreateGroceryAisleRequestSchema,
    type RenameGroceryAisleRequest,
    RenameGroceryAisleRequestSchema,
    type ReorderGroceryAislesRequest,
    ReorderGroceryAislesRequestSchema,
} from '@cocooning/couple-contract/groceries';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { GroceriesEndpoints } from '../endpoints/groceries.endpoints';
import { GroceriesRequest } from './groceries-request';
import {
    asGroceryAisle,
    asGroceryAisleList,
    asNothing,
} from './groceries.responses';
import { groceryRequestOutsideContract } from './outside-contract';

const { POST, PUT, DELETE } = HttpMethodEnum;
const NO_BODY = null;

export class ApiGroceryAislesGateway extends GroceryAislesGateway {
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
            groceryRequestOutsideContract('Grocery aisle'),
        );
    }

    // R9: the starter set for a couple without any aisle; the aisles of the couple either way.
    override createStarter() {
        const url = this.endpoints.starterAisles;
        return this.request.send(POST, url, NO_BODY, asGroceryAisleList);
    }

    override create(request: CreateGroceryAisleRequest) {
        const valid = CreateGroceryAisleRequestSchema.safeParse(request);
        const url = this.endpoints.aisles;
        return this.request.sendValid(POST, url, valid, asGroceryAisle);
    }

    override rename(aisleId: string, request: RenameGroceryAisleRequest) {
        const valid = RenameGroceryAisleRequestSchema.safeParse(request);
        const url = this.endpoints.aisle(aisleId);
        return this.request.sendValid(PUT, url, valid, asGroceryAisle);
    }

    override reorder(request: ReorderGroceryAislesRequest) {
        const valid = ReorderGroceryAislesRequestSchema.safeParse(request);
        const url = this.endpoints.aisleOrder;
        return this.request.sendValid(PUT, url, valid, asGroceryAisleList);
    }

    override delete(aisleId: string) {
        const url = this.endpoints.aisle(aisleId);
        return this.request.send(DELETE, url, NO_BODY, asNothing);
    }
}
