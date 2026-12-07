import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    OutingLabelListResponse,
    OutingLabelResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { OutingCard } from './outing-card.view-model';
import type { OutingMemoryItem } from './outing-memory-card.view-model';
import type { OutingSheetTarget } from './outing-sheet.view-model';

export type OutingLink = { readonly href: string; readonly domain: string };

// The page of a date: its card, its details, its memories, and the sheet that edits it.
export type OutingDetail = {
    readonly card: OutingCard;
    readonly note: string | null;
    readonly link: OutingLink | null;
    readonly isDone: boolean;
    readonly memories: readonly OutingMemoryItem[];
    readonly backHref: string;
    readonly labels: readonly OutingLabelResponse[];
    readonly edition: OutingSheetTarget;
    // R12: today in Paris, the day « On l'a fait » starts from.
    readonly today: string;
};

export const OutingPageStepEnum = {
    OUTING: 'OUTING',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type OutingReading = {
    readonly outing: Result<OutingResponse, ApiError>;
    readonly labels: Result<OutingLabelListResponse, ApiError>;
};

export type OutingPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | {
          readonly redirectTo: null;
          readonly viewModel:
              | {
                    readonly step: typeof OutingPageStepEnum.OUTING;
                    readonly outing: OutingDetail;
                }
              | {
                    readonly step: typeof OutingPageStepEnum.UNAVAILABLE;
                    readonly error: ApiError;
                    readonly backHref: string;
                };
      };
