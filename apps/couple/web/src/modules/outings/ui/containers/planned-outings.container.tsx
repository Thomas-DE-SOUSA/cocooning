'use client';

import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import { placeSearchGateway } from '../../gateways';
import { usePlannedOutingsScreen } from '../../hooks/use-planned-outings-screen';
import {
    type OutingsScreenViewModel,
    OutingsViewEnum,
} from '../../view-models/outings-screen.view-model';
import { NewOutingButton } from '../components/new-outing-button';
import { OutingSearchField } from '../components/outing-search-field';
import { OutingsViewTabs } from '../components/outings-view-tabs';
import { SecretNote } from '../components/secret-note';
import { OutingSearchResultsView } from '../views/outing-search-results.view';
import { OutingsListView } from '../views/outings-list.view';
import { OutingSheetsContainer } from './outing-sheets.container';

type Props = {
    readonly viewModel: Extract<OutingsScreenViewModel, { step: 'PLANNED' }>;
};

// R1, R9, R11: « Nos dates » or « Mes dates », searched and filtered on the phone; « + » adds a date.
export function PlannedOutingsContainer({ viewModel }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const screen = usePlannedOutingsScreen(viewModel, placeSearchGateway);
    return (
        <>
            <OutingsViewTabs tabs={viewModel.tabs} />
            {viewModel.view === OutingsViewEnum.MINE ? (
                <SecretNote text={t('secret')} />
            ) : null}
            <OutingSearchField
                label={t('search.label')}
                placeholder={t('search.placeholder')}
                cancelLabel={t('search.cancel')}
                query={screen.query}
                onQueryChange={screen.setQuery}
                onCancel={screen.cancelSearch}
            />
            {screen.query === '' ? (
                <OutingsListView
                    view={viewModel.view}
                    labels={viewModel.labels}
                    chips={screen.filters.chips}
                    cards={screen.filters.cards}
                    onOpenFilters={screen.filtersSheet.open}
                    onRemoveChip={screen.filters.remove}
                />
            ) : (
                <OutingSearchResultsView
                    view={viewModel.view}
                    found={screen.found}
                    places={screen.places}
                    onChoosePlace={screen.choosePlace}
                    onFillByHand={screen.fillByHand}
                />
            )}
            <NewOutingButton
                label={t('add.label')}
                onClick={screen.openNew}
            />
            <OutingSheetsContainer
                viewModel={viewModel}
                screen={screen}
            />
        </>
    );
}
