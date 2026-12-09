import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';

export type GroceryListReading = Result<GroceryListResponse, GroceryRefusal>;

// A grocery list as the page reads it: the list, where its « ⋯ » leads (« Rayons ») and the way back to the tab.
export type GroceryListScreen = {
    readonly kind: GroceryListKind;
    readonly list: GroceryListResponse;
    readonly listHref: string;
    readonly aislesHref: string;
    readonly backHref: string;
};

export const GroceryListPageStepEnum = {
    LIST: 'LIST',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type GroceryListPageViewModel =
    | {
          readonly step: typeof GroceryListPageStepEnum.LIST;
          readonly screen: GroceryListScreen;
      }
    | {
          readonly step: typeof GroceryListPageStepEnum.UNAVAILABLE;
          readonly error: GroceryRefusal;
          readonly backHref: string;
      };

export type GroceryListPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | {
          readonly redirectTo: null;
          readonly viewModel: GroceryListPageViewModel;
      };
