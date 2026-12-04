import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    GiftIdeaListResponse,
    WishClaimListResponse,
    WishLabelListResponse,
    WishListResponse,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GiftIdeaCard } from './gift-idea-card.view-model';
import type { GiftRow, GiftsSummaryView } from './gift-row.view-model';
import type { WishCard } from './wish-card.view-model';
import type { WishLabelItem } from './wish-label.view-model';

// Decisions 0060, 0066: the four lists of the Wishlist tab, in the order of its segments.
export const WishlistViewEnum = {
    MINE: 'MINE',
    PARTNER: 'PARTNER',
    IDEAS: 'IDEAS',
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
    // R13: my ideas only, read for every view since the planned ones count in « À offrir · N » (R15).
    readonly giftIdeas: Result<GiftIdeaListResponse, ApiError>;
};

export const WishlistStepEnum = {
    WISHES: 'WISHES',
    IDEAS: 'IDEAS',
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
          readonly step: typeof WishlistStepEnum.IDEAS;
          readonly tabs: readonly WishlistViewTab[];
          readonly cards: readonly GiftIdeaCard[];
      }
    | {
          readonly step: typeof WishlistStepEnum.GIFTS;
          readonly tabs: readonly WishlistViewTab[];
          readonly summary: GiftsSummaryView;
          readonly gifts: readonly GiftRow[];
          // R15: my planned ideas, under « Mes idées » after the claimed wishes.
          readonly ideas: readonly GiftIdeaCard[];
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
