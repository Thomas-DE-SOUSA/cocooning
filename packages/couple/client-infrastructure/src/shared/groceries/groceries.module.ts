import {
    CreateGroceryAisleUseCase,
    CreateGroceryProductUseCase,
    CreateStarterGroceryAislesUseCase,
    DeleteGroceryAisleUseCase,
    DeleteGroceryProductUseCase,
    EditGroceryProductUseCase,
    GetGroceryListSummaryUseCase,
    GetGroceryListUseCase,
    MarkGroceryProductMissingUseCase,
    RenameGroceryAisleUseCase,
    ReorderGroceryAislesUseCase,
    UnmarkGroceryProductMissingUseCase,
} from '@cocooning/couple-client-business-logic/groceries';
import type { SessionTokenProvider } from '../session/session-headers';
import { resolveGroceriesEndpoints } from './endpoints/groceries.endpoints';
import { ApiGroceryAislesGateway } from './gateways/api-grocery-aisles.gateway';
import { ApiGroceryListsGateway } from './gateways/api-grocery-lists.gateway';
import { ApiGroceryProductsGateway } from './gateways/api-grocery-products.gateway';
import { createCoupleRefusalHttpConfig } from '../couple-refusal-http-config';

export type GroceriesModule = ReturnType<typeof buildUseCases>;

type Gateways = {
    readonly lists: ApiGroceryListsGateway;
    readonly products: ApiGroceryProductsGateway;
    readonly aisles: ApiGroceryAislesGateway;
};

const buildUseCases = ({ lists, products, aisles }: Gateways) => ({
    getGroceryListSummary: new GetGroceryListSummaryUseCase(lists),
    getGroceryList: new GetGroceryListUseCase(lists),
    markGroceryProductMissing: new MarkGroceryProductMissingUseCase(lists),
    unmarkGroceryProductMissing: new UnmarkGroceryProductMissingUseCase(lists),
    createGroceryProduct: new CreateGroceryProductUseCase(products),
    editGroceryProduct: new EditGroceryProductUseCase(products),
    deleteGroceryProduct: new DeleteGroceryProductUseCase(products),
    createStarterGroceryAisles: new CreateStarterGroceryAislesUseCase(aisles),
    createGroceryAisle: new CreateGroceryAisleUseCase(aisles),
    renameGroceryAisle: new RenameGroceryAisleUseCase(aisles),
    reorderGroceryAisles: new ReorderGroceryAislesUseCase(aisles),
    deleteGroceryAisle: new DeleteGroceryAisleUseCase(aisles),
});

// The gateways stay inside; getSessionToken is only called when a use case runs (decision 0036). The live signal
// has no use case here: WatchGroceryListUseCase is built in the browser on its EventSource adapter.
export function createGroceriesModule(
    apiBaseUrl: string,
    timeoutMs: number,
    getSessionToken: SessionTokenProvider,
): GroceriesModule {
    const endpoints = resolveGroceriesEndpoints(apiBaseUrl);
    const httpConfig = createCoupleRefusalHttpConfig(timeoutMs);
    return buildUseCases({
        lists: new ApiGroceryListsGateway(
            endpoints,
            httpConfig,
            getSessionToken,
        ),
        products: new ApiGroceryProductsGateway(
            endpoints,
            httpConfig,
            getSessionToken,
        ),
        aisles: new ApiGroceryAislesGateway(
            endpoints,
            httpConfig,
            getSessionToken,
        ),
    });
}
