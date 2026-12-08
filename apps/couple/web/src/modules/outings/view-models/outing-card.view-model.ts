import type { OutingAreaPresentation } from '@cocooning/couple-client-business-logic/outings';
import type {
    OutingLabelResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';

// A date of « Nos dates » or « Mes dates »: what the search, the filters, the map and « Autour de moi » read (R9, R11,
// R15, R16), and what the card shows.
export type OutingCard = Pick<
    OutingResponse,
    | 'outingId'
    | 'name'
    | 'address'
    | 'cuisine'
    | 'labelId'
    | 'priceRange'
    | 'area'
    | 'isOwner'
    | 'latitude'
    | 'longitude'
> & {
    readonly href: string;
    readonly areaText: OutingAreaPresentation | null;
    // R4: « €€ », « 12,50 € » or « € · 12,50 € »; null without a price.
    readonly price: string | null;
    // null when its label was deleted while a private date of the other carried it (R8).
    readonly label: OutingLabelResponse | null;
    readonly isShared: boolean;
    readonly photoSrc: string | null;
};
