import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListSummaryResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';

export type GroceryListsReading = Result<
    GroceryListSummaryResponse,
    GroceryRefusal
>;

// One of the two cards of the Lists tab: my « Chez moi » or « Chez mon âme sœur », and how many products to buy (R1, R3).
export type GroceryListSummaryCard = {
    readonly kind: GroceryListKind;
    readonly href: string;
    readonly missingCount: number;
};

export const GroceryListsStepEnum = {
    CARDS: 'CARDS',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type GroceryListsViewModel =
    | {
          readonly step: typeof GroceryListsStepEnum.CARDS;
          readonly cards: readonly GroceryListSummaryCard[];
      }
    | {
          readonly step: typeof GroceryListsStepEnum.UNAVAILABLE;
          readonly error: GroceryRefusal;
      };

export type GroceryListsPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | { readonly redirectTo: null; readonly viewModel: GroceryListsViewModel };
