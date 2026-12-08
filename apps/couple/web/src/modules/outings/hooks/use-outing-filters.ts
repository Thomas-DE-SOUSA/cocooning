import {
    filterOutings,
    listOutingFilterChoices,
    NO_OUTING_FILTERS,
    type OutingFilterChoice,
    type OutingFilters,
    removeOutingFilterChoice,
    toggleOutingFilterChoice,
} from '@cocooning/couple-client-business-logic/outings';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { useMemo, useState } from 'react';
import { presentOutingFilterGroups } from '../presenters/outing-filter-groups.presenter';
import type { OutingCard } from '../view-models/outing-card.view-model';

// R11: the filters of the view, kept in the browser (decision 0070); each chip removed with one gesture.
export function useOutingFilters(
    cards: readonly OutingCard[],
    labels: readonly OutingLabelResponse[],
) {
    const [filters, setFilters] = useState<OutingFilters>(NO_OUTING_FILTERS);
    // The same list until the cards or the filters change: the map redraws its pins only then (R15).
    const filtered = useMemo(
        () => filterOutings(cards, filters),
        [cards, filters],
    );
    return {
        cards: filtered,
        chips: listOutingFilterChoices(filters),
        groups: presentOutingFilterGroups(cards, labels, filters),
        isFiltered: listOutingFilterChoices(filters).length > 0,
        toggle: (choice: OutingFilterChoice) =>
            setFilters((current) => toggleOutingFilterChoice(current, choice)),
        remove: (choice: OutingFilterChoice) =>
            setFilters((current) => removeOutingFilterChoice(current, choice)),
        clear: () => setFilters(NO_OUTING_FILTERS),
    };
}
