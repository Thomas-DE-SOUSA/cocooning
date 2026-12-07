import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';

// R12: a memory, its day written out (« samedi 22 novembre 2026 »), its word and its photo.
export type OutingMemoryItem = {
    readonly outingMemoryId: string;
    readonly day: string;
    readonly note: string | null;
    readonly photoSrc: string | null;
};

// R12: a date of « Souvenirs », shown by its most recent memory; its photo, else the photo of the date.
export type OutingMemoryCard = {
    readonly outingId: string;
    readonly href: string;
    readonly name: string;
    readonly label: OutingLabelResponse | null;
    readonly latest: OutingMemoryItem;
    readonly photoSrc: string | null;
};
