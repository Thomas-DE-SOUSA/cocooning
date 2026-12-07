import type { OutingResponse } from '@cocooning/couple-contract/outings';
import {
    type OutingAreaKind,
    OutingAreaKindEnum,
} from '@cocooning/couple-shared-kernel/enums';

// R10: the districts shown first in the Où group, before « Autres… » (maquette `Dates`).
export const OUTING_TOP_DISTRICT_COUNT = 3;

const WIDER_AREA_KINDS: readonly OutingAreaKind[] = [
    OutingAreaKindEnum.AROUND_PARIS,
    OutingAreaKindEnum.FRANCE,
    OutingAreaKindEnum.WORLD,
];

export type OutingDistrictCount = {
    readonly district: number;
    readonly count: number;
};

export type OutingAreaOptions = {
    readonly topDistricts: readonly OutingDistrictCount[];
    readonly otherDistricts: readonly OutingDistrictCount[];
    readonly widerAreas: readonly OutingAreaKind[];
};

type Located = Pick<OutingResponse, 'area'>;

const districtsOf = (outings: readonly Located[]): readonly number[] =>
    outings.flatMap(({ area }) =>
        area?.kind === OutingAreaKindEnum.PARIS_DISTRICT &&
        area.district !== null
            ? [area.district]
            : [],
    );

const countDistricts = (
    districts: readonly number[],
): readonly OutingDistrictCount[] =>
    [...new Set(districts)].map((district) => ({
        district,
        count: districts.filter((one) => one === district).length,
    }));

const byCountThenDistrict = (
    one: OutingDistrictCount,
    other: OutingDistrictCount,
): number => other.count - one.count || one.district - other.district;

const byDistrict = (
    one: OutingDistrictCount,
    other: OutingDistrictCount,
): number => one.district - other.district;

// R10: the Où group of the Filtres sheet, from the dates of the current view: the districts that have the most dates
// first, the others under « Autres… » in their order, then Autour de Paris, France and Monde.
export const presentOutingAreaOptions = (
    outings: readonly Located[],
): OutingAreaOptions => {
    const ranked = [...countDistricts(districtsOf(outings))].sort(
        byCountThenDistrict,
    );
    return {
        topDistricts: ranked.slice(0, OUTING_TOP_DISTRICT_COUNT),
        otherDistricts: ranked
            .slice(OUTING_TOP_DISTRICT_COUNT)
            .sort(byDistrict),
        widerAreas: WIDER_AREA_KINDS,
    };
};
