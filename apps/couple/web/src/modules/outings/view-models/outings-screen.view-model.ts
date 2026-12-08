import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    OutingLabelListResponse,
    OutingLabelResponse,
    OutingListResponse,
} from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { OutingCard } from './outing-card.view-model';
import type { OutingMemoryCard } from './outing-memory-card.view-model';

// Decision 0068: the three lists of the Dates tab, in the order of its segments.
export const OutingsViewEnum = {
    OURS: 'OURS',
    MINE: 'MINE',
    MEMORIES: 'MEMORIES',
} as const;

export type OutingsView =
    (typeof OutingsViewEnum)[keyof typeof OutingsViewEnum];

export type PlannedOutingsView =
    typeof OutingsViewEnum.OURS | typeof OutingsViewEnum.MINE;

export type OutingsViewTab = {
    readonly view: OutingsView;
    readonly href: string;
    readonly isCurrent: boolean;
};

// The dates to do, the memories and the labels, read for every view: a label in use counts the dates of all three (R8).
export type OutingsReading = {
    readonly planned: Result<OutingListResponse, ApiError>;
    readonly memories: Result<OutingListResponse, ApiError>;
    readonly labels: Result<OutingLabelListResponse, ApiError>;
};

export const OutingsStepEnum = {
    PLANNED: 'PLANNED',
    MEMORIES: 'MEMORIES',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type OutingsScreenViewModel =
    | {
          readonly step: typeof OutingsStepEnum.PLANNED;
          readonly view: PlannedOutingsView;
          readonly tabs: readonly OutingsViewTab[];
          readonly labels: readonly OutingLabelResponse[];
          readonly cards: readonly OutingCard[];
          // R8: the dates I see that carry each label, whatever their list, said when its deletion is refused.
          readonly labelUseCounts: Readonly<Record<string, number>>;
      }
    | {
          readonly step: typeof OutingsStepEnum.MEMORIES;
          readonly tabs: readonly OutingsViewTab[];
          // R13: the memories of the dates I kept for me are counted apart.
          readonly sharedMemoryCount: number;
          readonly privateMemoryCount: number;
          readonly memories: readonly OutingMemoryCard[];
      }
    | {
          readonly step: typeof OutingsStepEnum.UNAVAILABLE;
          readonly tabs: readonly OutingsViewTab[];
          readonly error: ApiError;
      };

export type OutingsPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | { readonly redirectTo: null; readonly viewModel: OutingsScreenViewModel };
