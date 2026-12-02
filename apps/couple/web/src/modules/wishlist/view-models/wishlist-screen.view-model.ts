import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    WishClaimListResponse,
    WishLabelListResponse,
    WishListResponse,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GiftRow, GiftsSummaryView } from './gift-row.view-model';
import type { WishCard } from './wish-card.view-model';
import type { WishLabelItem } from './wish-label.view-model';

// Decision 0060: the three lists of the Envies section.
export const WishlistViewEnum = {
    MINE: 'MINE',
    PARTNER: 'PARTNER',
    GIFTS: 'GIFTS',
} as const;

export type WishlistView =
    (typeof WishlistViewEnum)[keyof typeof WishlistViewEnum];

// « À offrir » carries what is left to buy when the claims could be read.
export type WishlistViewTab = {
    readonly view: WishlistView;
    readonly href: string;
    readonly isCurrent: boolean;
    readonly count: number | null;
};

export type WishlistReading = {
    readonly wishes: Result<WishListResponse, ApiError> | null;
    readonly claims: Result<WishClaimListResponse, ApiError>;
    readonly labels: Result<WishLabelListResponse, ApiError>;
};

export const WishlistStepEnum = {
    WISHES: 'WISHES',
    GIFTS: 'GIFTS',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type WishlistScreenViewModel =
    | {
          readonly step: typeof WishlistStepEnum.WISHES;
          readonly view:
              typeof WishlistViewEnum.MINE | typeof WishlistViewEnum.PARTNER;
          readonly tabs: readonly WishlistViewTab[];
          readonly labels: readonly WishLabelItem[];
          readonly cards: readonly WishCard[];
      }
    | {
          readonly step: typeof WishlistStepEnum.GIFTS;
          readonly tabs: readonly WishlistViewTab[];
          readonly summary: GiftsSummaryView;
          readonly gifts: readonly GiftRow[];
      }
    | {
          readonly step: typeof WishlistStepEnum.UNAVAILABLE;
          readonly tabs: readonly WishlistViewTab[];
          readonly error: ApiError;
      };

export type WishlistPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | {
          readonly redirectTo: null;
          readonly viewModel: WishlistScreenViewModel;
      };
