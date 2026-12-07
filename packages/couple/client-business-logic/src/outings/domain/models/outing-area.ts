import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { OutingAreaKindEnum } from '@cocooning/couple-shared-kernel/enums';

// R10: the « Où » of a date, a Paris district with its number, Autour de Paris, France or Monde.
export type OutingArea = NonNullable<OutingResponse['area']>;

export const isSameOutingArea = (one: OutingArea, other: OutingArea): boolean =>
    one.kind === other.kind && one.district === other.district;

// How the screen writes an area: the first district reads « 1er », the others « 10e ».
export const OutingAreaDisplayEnum = {
    PARIS_FIRST_DISTRICT: 'PARIS_FIRST_DISTRICT',
    PARIS_DISTRICT: 'PARIS_DISTRICT',
    AROUND_PARIS: 'AROUND_PARIS',
    FRANCE: 'FRANCE',
    WORLD: 'WORLD',
} as const;

export type OutingAreaDisplay =
    (typeof OutingAreaDisplayEnum)[keyof typeof OutingAreaDisplayEnum];

export type OutingAreaPresentation = {
    readonly display: OutingAreaDisplay;
    readonly district: number | null;
};

const FIRST_DISTRICT = 1;

const displayOf = ({ kind, district }: OutingArea): OutingAreaDisplay => {
    if (kind !== OutingAreaKindEnum.PARIS_DISTRICT) return kind;
    return district === FIRST_DISTRICT
        ? OutingAreaDisplayEnum.PARIS_FIRST_DISTRICT
        : OutingAreaDisplayEnum.PARIS_DISTRICT;
};

// R10: what the screen shows for an area, its French words coming from the web app; no area, nothing shown.
export const presentOutingArea = (
    area: OutingArea | null,
): OutingAreaPresentation | null =>
    area === null
        ? null
        : { display: displayOf(area), district: area.district };
