import type { DomainEvent } from '@cocooning/shared-kernel/domain';

// The Yjs state of a note as the real-time channel stores it, with its unchecked task items (R28): the count of a
// list's home, kept for every note and shown for lists only; and the writing told to the other partner (decision 0081),
// written in the same transaction.
export type NoteDocument = {
    readonly content: Uint8Array;
    readonly openItemCount: number;
    readonly events: ReadonlyArray<DomainEvent>;
};
