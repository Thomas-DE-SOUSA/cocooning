import {
    countOutingsByLabel,
    isOutingFilterChosen,
    listOutingCuisines,
    type OutingFilterChoice,
    OutingFilterGroupEnum,
    type OutingFilters,
    presentOutingAreaOptions,
} from '@cocooning/couple-client-business-logic/outings';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import {
    OutingAreaKindEnum,
    OutingPriceRangeEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { OutingCard } from '../view-models/outing-card.view-model';
import type {
    OutingFilterGroups,
    OutingFilterOption,
} from '../view-models/outing-filter-sheet.view-model';

const { LABEL, PRICE_RANGE, AREA, CUISINE } = OutingFilterGroupEnum;

const optionOf =
    (filters: OutingFilters) =>
    (choice: OutingFilterChoice): OutingFilterOption => ({
        choice,
        isChosen: isOutingFilterChosen(filters, choice),
    });

const districtChoice = ({ district }: { readonly district: number }) =>
    ({
        group: AREA,
        area: { kind: OutingAreaKindEnum.PARIS_DISTRICT, district },
    }) as const;

// R4, R5, R10, R11: the four groups of the Filtres sheet, read from the dates of the current view.
export function presentOutingFilterGroups(
    cards: readonly OutingCard[],
    labels: readonly OutingLabelResponse[],
    filters: OutingFilters,
): OutingFilterGroups {
    const option = optionOf(filters);
    const areas = presentOutingAreaOptions(cards);
    return {
        labels: countOutingsByLabel(cards, labels).map(({ label, count }) => ({
            ...option({ group: LABEL, labelId: label.outingLabelId }),
            name: label.name,
            count,
        })),
        priceRanges: Object.values(OutingPriceRangeEnum).map((priceRange) =>
            option({ group: PRICE_RANGE, priceRange }),
        ),
        topDistricts: areas.topDistricts.map(districtChoice).map(option),
        otherDistricts: areas.otherDistricts.map(districtChoice).map(option),
        widerAreas: areas.widerAreas.map((kind) =>
            option({ group: AREA, area: { kind, district: null } }),
        ),
        cuisines: listOutingCuisines(cards).map((cuisine) =>
            option({ group: CUISINE, cuisine }),
        ),
    };
}
