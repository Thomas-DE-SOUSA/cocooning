import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GiftIdeaCard } from './gift-idea-card.view-model';
import type { CardLink, CardSpecs } from './wish-page.view-model';
import type { SheetTarget } from './wish-sheet.view-model';

// R13 to R16: my whole idea, on its page, ready to edit.
export type GiftIdeaDetail = {
    readonly card: GiftIdeaCard;
    readonly backHref: string;
    readonly specs: CardSpecs;
    readonly note: string | null;
    readonly link: CardLink;
    // R16: my idea written back in the sheet, with its photo.
    readonly edition: SheetTarget;
};

export const GiftIdeaPageStepEnum = {
    GIFT_IDEA: 'GIFT_IDEA',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type GiftIdeaReading = Result<GiftIdeaResponse, ApiError>;

export type GiftIdeaPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | {
          readonly redirectTo: null;
          readonly viewModel:
              | {
                    readonly step: typeof GiftIdeaPageStepEnum.GIFT_IDEA;
                    readonly giftIdea: GiftIdeaDetail;
                }
              | {
                    readonly step: typeof GiftIdeaPageStepEnum.UNAVAILABLE;
                    readonly error: ApiError;
                    readonly backHref: string;
                };
      };
