import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    WishLabelListResponse,
    WishResponse,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { WishCard } from './wish-card.view-model';
import type { WishLabelItem } from './wish-label.view-model';
import type { WishSheetTarget } from './wish-sheet.view-model';
import type { WishlistView } from './wishlist-screen.view-model';

// What the reader may do on the page of a wish (R5, R7, R9): the author acts on it; the other claims it, unless it is
// set aside, and the claim stays secret.
export const WishRoleEnum = {
    OWNER: 'OWNER',
    CLAIMABLE: 'CLAIMABLE',
    CLAIMED_BY_ME: 'CLAIMED_BY_ME',
    SET_ASIDE_BY_PARTNER: 'SET_ASIDE_BY_PARTNER',
} as const;

export type WishRole = (typeof WishRoleEnum)[keyof typeof WishRoleEnum];

export const WishSpecEnum = {
    SHOE_SIZE: 'SHOE_SIZE',
    SIZE: 'SIZE',
    COLOR: 'COLOR',
} as const;

export type WishSpec = (typeof WishSpecEnum)[keyof typeof WishSpecEnum];

export type WishDetail = {
    readonly card: WishCard;
    readonly role: WishRole;
    readonly backView: WishlistView;
    readonly backHref: string;
    // Pointure, taille, couleur; null when none is given.
    readonly specs:
        | readonly {
              readonly spec: WishSpec;
              readonly value: string | null;
          }[]
        | null;
    readonly note: string | null;
    readonly link: { readonly href: string; readonly domain: string } | null;
    // R5: my wish written back in the sheet; null on a wish of the other.
    readonly edition: WishSheetTarget | null;
    readonly labels: readonly WishLabelItem[];
};

export const WishPageStepEnum = {
    WISH: 'WISH',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type WishReading = {
    readonly wish: Result<WishResponse, ApiError>;
    readonly labels: Result<WishLabelListResponse, ApiError>;
};

export type WishPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | {
          readonly redirectTo: null;
          readonly viewModel:
              | {
                    readonly step: typeof WishPageStepEnum.WISH;
                    readonly wish: WishDetail;
                }
              | {
                    readonly step: typeof WishPageStepEnum.UNAVAILABLE;
                    readonly error: ApiError;
                    readonly backHref: string;
                };
      };
