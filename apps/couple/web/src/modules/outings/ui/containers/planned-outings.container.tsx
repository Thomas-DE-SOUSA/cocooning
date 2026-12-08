'use client';

import {
    type OutingListMode,
    OutingListModeEnum,
} from '@cocooning/couple-client-business-logic/outings';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import {
    aroundMeExplanationGateway,
    phonePositionGateway,
    placeSearchGateway,
} from '../../gateways';
import { useAroundMe } from '../../hooks/use-around-me';
import { useOutingListMode } from '../../hooks/use-outing-list-mode';
import { usePlannedOutingsScreen } from '../../hooks/use-planned-outings-screen';
import type { OutingsMapStyles } from '../../view-models/outings-map.view-model';
import {
    type OutingsScreenViewModel,
    OutingsViewEnum,
} from '../../view-models/outings-screen.view-model';
import { AroundMeNotice } from '../components/around-me-notice';
import { NewOutingButton } from '../components/new-outing-button';
import { OutingListModeSwitch } from '../components/outing-list-mode-switch';
import { OutingSearchField } from '../components/outing-search-field';
import { OutingsViewTabs } from '../components/outings-view-tabs';
import { SecretNote } from '../components/secret-note';
import { AroundMeDrawerContainer } from './around-me-drawer.container';
import { OutingSheetsContainer } from './outing-sheets.container';
import { PlannedOutingsBodyContainer } from './planned-outings-body.container';

type Props = {
    readonly viewModel: Extract<OutingsScreenViewModel, { step: 'PLANNED' }>;
    readonly initialMode: OutingListMode;
    readonly mapStyles: OutingsMapStyles;
};

// R1, R9, R11, R15 to R17: « Nos dates » or « Mes dates », searched and filtered on the phone, as a list or a map,
// around me; « + » adds a date.
export function PlannedOutingsContainer({ viewModel, ...props }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const screen = usePlannedOutingsScreen(viewModel, placeSearchGateway);
    const mode = useOutingListMode(viewModel.view, props.initialMode);
    const aroundMe = useAroundMe(
        phonePositionGateway,
        aroundMeExplanationGateway,
    );
    return (
        <>
            <OutingsViewTabs tabs={viewModel.tabs} />
            {viewModel.view === OutingsViewEnum.MINE ? (
                <SecretNote text={t('secret')} />
            ) : null}
            <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                    <OutingSearchField
                        label={t('search.label')}
                        placeholder={t('search.placeholder')}
                        cancelLabel={t('search.cancel')}
                        query={screen.query}
                        onQueryChange={screen.setQuery}
                        onCancel={screen.cancelSearch}
                    />
                </div>
                {screen.query === '' ? (
                    <OutingListModeSwitch
                        mode={mode.mode}
                        onChoose={mode.choose}
                    />
                ) : null}
            </div>
            <AroundMeNotice status={aroundMe.state.status} />
            <PlannedOutingsBodyContainer
                viewModel={viewModel}
                screen={screen}
                mode={mode.mode}
                aroundMe={aroundMe}
                mapStyles={props.mapStyles}
            />
            {mode.mode === OutingListModeEnum.LIST ? (
                <NewOutingButton
                    label={t('add.label')}
                    onClick={screen.openNew}
                />
            ) : null}
            <OutingSheetsContainer
                viewModel={viewModel}
                screen={screen}
            />
            <AroundMeDrawerContainer aroundMe={aroundMe} />
        </>
    );
}
