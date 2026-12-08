'use client';

import {
    aroundMePositionOf,
    type OutingListMode,
    OutingListModeEnum,
} from '@cocooning/couple-client-business-logic/outings';
import type { useAroundMe } from '../../hooks/use-around-me';
import type { usePlannedOutingsScreen } from '../../hooks/use-planned-outings-screen';
import { presentOutingsAroundMe } from '../../presenters/outings-around-me.presenter';
import type { OutingsMapStyles } from '../../view-models/outings-map.view-model';
import type { OutingsScreenViewModel } from '../../view-models/outings-screen.view-model';
import { OutingFilterBar } from '../components/outing-filter-bar';
import { OutingSearchResultsView } from '../views/outing-search-results.view';
import { OutingsListView } from '../views/outings-list.view';
import { OutingsMapContainer } from './outings-map.container';

type Props = {
    readonly viewModel: Extract<OutingsScreenViewModel, { step: 'PLANNED' }>;
    readonly screen: ReturnType<typeof usePlannedOutingsScreen>;
    readonly mode: OutingListMode;
    readonly aroundMe: ReturnType<typeof useAroundMe>;
    readonly mapStyles: OutingsMapStyles;
};

// R9, R11, R15, R16: what a typed search found, or the dates of the view under their filters, as a list (around me once
// the phone gave its position) or as a map.
export function PlannedOutingsBodyContainer(props: Props) {
    const { viewModel, screen, aroundMe } = props;
    const position = aroundMePositionOf(aroundMe.state);
    if (screen.query !== '') {
        return (
            <OutingSearchResultsView
                view={viewModel.view}
                found={screen.found}
                places={screen.places}
                onChoosePlace={screen.choosePlace}
                onFillByHand={screen.fillByHand}
            />
        );
    }
    if (props.mode === OutingListModeEnum.MAP) {
        return (
            <>
                <OutingFilterBar
                    chips={screen.filters.chips}
                    labels={viewModel.labels}
                    onOpenFilters={screen.filtersSheet.open}
                    onRemove={screen.filters.remove}
                    isAroundMe={position !== null}
                    onStopAroundMe={aroundMe.stop}
                />
                <OutingsMapContainer
                    styles={props.mapStyles}
                    cards={screen.filters.cards}
                    aroundMe={aroundMe}
                />
            </>
        );
    }
    return (
        <OutingsListView
            view={viewModel.view}
            labels={viewModel.labels}
            chips={screen.filters.chips}
            cards={screen.filters.cards}
            aroundMe={
                position === null
                    ? null
                    : presentOutingsAroundMe(screen.filters.cards, position)
            }
            onOpenFilters={screen.filtersSheet.open}
            onRemoveChip={screen.filters.remove}
            onStopAroundMe={aroundMe.stop}
        />
    );
}
