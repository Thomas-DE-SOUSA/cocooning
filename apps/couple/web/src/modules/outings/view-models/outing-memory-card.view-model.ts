import type { OutingAreaPresentation } from '@cocooning/couple-client-business-logic/outings';
import type {
    OutingLabelResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';

// R12: a memory, its day written out (« samedi 22 novembre 2026 »), its word and its photo.
export type OutingMemoryItem = {
    readonly outingMemoryId: string;
    readonly day: string;
    readonly note: string | null;
    readonly photoSrc: string | null;
};

// R12, R13, R15: a date of « Souvenirs », shown by its most recent memory; its photo, else the photo of the date;
// whether it stayed mine alone; its position and area for the map.
export type OutingMemoryCard = Pick<
    OutingResponse,
    'outingId' | 'name' | 'labelId' | 'latitude' | 'longitude'
> & {
    readonly href: string;
    readonly areaText: OutingAreaPresentation | null;
    readonly label: OutingLabelResponse | null;
    readonly latest: OutingMemoryItem;
    readonly photoSrc: string | null;
    readonly isPrivate: boolean;
};
