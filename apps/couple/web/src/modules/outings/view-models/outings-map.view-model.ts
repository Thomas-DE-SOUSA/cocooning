import type {
    OutingDistanceUnit,
    OutingMapBounds,
    OutingMapPoint,
} from '@cocooning/couple-client-business-logic/outings';
import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import type { OutingCard } from './outing-card.view-model';

// Decision 0071: the two styles of the map, read by the server from the configuration of the web app.
export type OutingsMapStyles = {
    readonly light: string;
    readonly dark: string;
};

// R15: a date to do is a drop with a dot, a memory a drop with a heart.
export const OutingMapPinKindEnum = {
    PLANNED: 'PLANNED',
    MEMORY: 'MEMORY',
} as const;

export type OutingMapPinKind =
    (typeof OutingMapPinKindEnum)[keyof typeof OutingMapPinKindEnum];

// What the map reads of a card of « Nos dates », « Mes dates » or « Souvenirs ».
export type OutingMapCard = Pick<
    OutingCard,
    'outingId' | 'name' | 'labelId' | 'latitude' | 'longitude' | 'label'
>;

// R15: a pin of the map, in the colour of its label; neutral when the label is gone.
export type OutingMapPin = OutingMapPoint & {
    readonly color: LabelColor | null;
    readonly kind: OutingMapPinKind;
};

export type OutingsMapPresentation = {
    readonly pins: readonly OutingMapPin[];
    readonly bounds: OutingMapBounds | null;
};

// R16: « à 450 m », « à 1,2 km »: the unit picks the sentence, the number is already written in French.
export type OutingDistanceText = {
    readonly unit: OutingDistanceUnit;
    readonly value: string;
};

export type OutingNearbyCard = {
    readonly card: OutingCard;
    readonly distance: OutingDistanceText;
    readonly isNearest: boolean;
};

export type OutingsAroundMePresentation = {
    readonly nearby: readonly OutingNearbyCard[];
    readonly withoutPosition: readonly OutingCard[];
};
