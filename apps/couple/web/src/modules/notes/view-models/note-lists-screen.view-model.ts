import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { NoteListIndexResponse } from '@cocooning/couple-contract/notes';
import type { Result } from '@cocooning/shared-kernel/utils';

// R28: one of « Nos listes », with what is left to check; a list rien que pour moi carries a padlock.
export type NoteListCard = {
    readonly noteId: string;
    readonly href: string;
    readonly title: string;
    readonly emoji: string | null;
    readonly openItemCount: number;
    readonly isPrivate: boolean;
};

export type NoteListsReading = Result<NoteListIndexResponse, ApiError>;

export const NoteListsStepEnum = {
    LISTS: 'LISTS',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type NoteListsScreenViewModel =
    | {
          readonly step: typeof NoteListsStepEnum.LISTS;
          readonly lists: readonly NoteListCard[];
      }
    | {
          readonly step: typeof NoteListsStepEnum.UNAVAILABLE;
          readonly error: ApiError;
      };

export type NoteListsPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | {
          readonly redirectTo: null;
          readonly viewModel: NoteListsScreenViewModel;
      };
