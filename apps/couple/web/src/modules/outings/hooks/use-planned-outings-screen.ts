import {
    searchOutings,
    toPlaceFormFields,
} from '@cocooning/couple-client-business-logic/outings';
import type { PlaceSuggestionResponse } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { OUTING_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { useState } from 'react';
import type { PlaceSearchGateway } from '../gateways/ports/place-search.gateway';
import { presentNewOuting } from '../presenters/outing-form.presenter';
import type { OutingSheetTarget } from '../view-models/outing-sheet.view-model';
import {
    type OutingsScreenViewModel,
    OutingsViewEnum,
} from '../view-models/outings-screen.view-model';
import { useDrawerOpen } from './use-drawer-open';
import { useDrawerTarget } from '@/shared/application/drawer-target/use-drawer-target';
import { useOutingFilters } from './use-outing-filters';
import { usePlaceSearch } from './use-place-search';

type PlannedViewModel = Extract<OutingsScreenViewModel, { step: 'PLANNED' }>;

// Composition hook of « Nos dates » and « Mes dates » (R1, R9, R11): the search of our dates and of new places, the
// filters, and the sheets of a new date, of the filters and of the labels.
export function usePlannedOutingsScreen(
    viewModel: PlannedViewModel,
    placeSearchGateway: PlaceSearchGateway,
) {
    const [query, setQuery] = useState('');
    const filters = useOutingFilters(viewModel.cards, viewModel.labels);
    const places = usePlaceSearch(placeSearchGateway, query);
    const sheet = useDrawerTarget<OutingSheetTarget>();
    const visibility =
        viewModel.view === OutingsViewEnum.MINE
            ? OutingVisibilityEnum.PRIVATE
            : OutingVisibilityEnum.SHARED;
    const openNew = (filled: Parameters<typeof presentNewOuting>[1]) => {
        setQuery('');
        sheet.open(presentNewOuting(visibility, filled));
    };
    return {
        query,
        setQuery,
        cancelSearch: () => setQuery(''),
        found: searchOutings(viewModel.cards, viewModel.labels, query),
        places,
        filters,
        sheet,
        filtersSheet: useDrawerOpen(),
        labelsSheet: useDrawerOpen(),
        openNew: () => openNew({}),
        choosePlace: (place: PlaceSuggestionResponse) =>
            openNew(toPlaceFormFields(place)),
        fillByHand: () =>
            openNew({ name: query.trim().slice(0, OUTING_NAME_MAX_LENGTH) }),
    };
}
