import type { WatchGroceryListUseCase } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryAisleFoldsStore } from '../gateways/ports/grocery-aisle-folds.store';
import type { GroceryCatalogGateway } from '../gateways/ports/grocery-catalog.gateway';
import type { GroceryListGateway } from '../gateways/ports/grocery-list.gateway';

// What the screen of a list is built on, injected by its container (core-frontend.md rule 21).
export type GroceryListScreenGateways = {
    readonly list: GroceryListGateway;
    readonly catalog: GroceryCatalogGateway;
    readonly watch: WatchGroceryListUseCase;
    readonly folds: GroceryAisleFoldsStore;
};

// The add sheet: typing a name among the products of the couple, then « Nouveau produit » for a name nobody has.
export const GrocerySheetStepEnum = {
    ADD: 'ADD',
    NEW_PRODUCT: 'NEW_PRODUCT',
} as const;

export type GrocerySheetStep =
    | { readonly kind: typeof GrocerySheetStepEnum.ADD }
    | {
          readonly kind: typeof GrocerySheetStepEnum.NEW_PRODUCT;
          readonly name: string;
      };

// R6: a name already taken by a product of the couple, offered instead of a second one.
export type TakenGroceryProduct = {
    readonly productId: string;
    readonly name: string;
};

// The add sheet as its container drives it (`useGrocerySheet`).
export type GrocerySheetState = {
    readonly isOpen: boolean;
    readonly opening: number;
    readonly step: GrocerySheetStep;
    readonly open: () => void;
    readonly close: () => void;
    readonly toNewProduct: (name: string) => void;
    readonly backToAdd: () => void;
};
