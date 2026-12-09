import {
    type GroceryLiveGateway,
    WatchGroceryListUseCase,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListScreenGateways } from '../view-models/grocery-list-screen.view-model';
import { groceriesAisleCreateAction } from '../actions/groceries-aisle-create.action';
import { groceriesAisleDeleteAction } from '../actions/groceries-aisle-delete.action';
import { groceriesAisleRenameAction } from '../actions/groceries-aisle-rename.action';
import { groceriesAisleReorderAction } from '../actions/groceries-aisle-reorder.action';
import { groceriesListReadAction } from '../actions/groceries-list-read.action';
import { groceriesMissingMarkAction } from '../actions/groceries-missing-mark.action';
import { groceriesMissingUnmarkAction } from '../actions/groceries-missing-unmark.action';
import { groceriesProductCreateAction } from '../actions/groceries-product-create.action';
import { groceriesProductDeleteAction } from '../actions/groceries-product-delete.action';
import { groceriesProductEditAction } from '../actions/groceries-product-edit.action';
import { EventSourceGroceryLiveGateway } from './browser/event-source-grocery-live.gateway';
import { LocalStorageGroceryAisleFoldsStore } from './browser/local-storage-grocery-aisle-folds.store';
import type { GroceryAisleFoldsStore } from './ports/grocery-aisle-folds.store';
import type { GroceryCatalogGateway } from './ports/grocery-catalog.gateway';
import type { GroceryListGateway } from './ports/grocery-list.gateway';
import { ServerActionGroceryCatalogGateway } from './server-action/server-action-grocery-catalog.gateway';
import { ServerActionGroceryListGateway } from './server-action/server-action-grocery-list.gateway';

export const groceryListGateway: GroceryListGateway =
    new ServerActionGroceryListGateway({
        read: groceriesListReadAction,
        markMissing: groceriesMissingMarkAction,
        unmarkMissing: groceriesMissingUnmarkAction,
    });

export const groceryCatalogGateway: GroceryCatalogGateway =
    new ServerActionGroceryCatalogGateway({
        createProduct: groceriesProductCreateAction,
        editProduct: groceriesProductEditAction,
        deleteProduct: groceriesProductDeleteAction,
        createAisle: groceriesAisleCreateAction,
        renameAisle: groceriesAisleRenameAction,
        reorderAisles: groceriesAisleReorderAction,
        deleteAisle: groceriesAisleDeleteAction,
    });

const groceryLiveGateway: GroceryLiveGateway =
    new EventSourceGroceryLiveGateway();

const groceryAisleFoldsStore: GroceryAisleFoldsStore =
    new LocalStorageGroceryAisleFoldsStore();

// What the screen of a list is built on; WatchGroceryListUseCase runs in the browser on the EventSource adapter.
export const groceryListScreenGateways: GroceryListScreenGateways = {
    list: groceryListGateway,
    catalog: groceryCatalogGateway,
    watch: new WatchGroceryListUseCase(groceryLiveGateway),
    folds: groceryAisleFoldsStore,
};
