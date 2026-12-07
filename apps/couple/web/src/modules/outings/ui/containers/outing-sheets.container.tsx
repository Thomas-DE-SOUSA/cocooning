'use client';

import type { usePlannedOutingsScreen } from '../../hooks/use-planned-outings-screen';
import type { OutingsScreenViewModel } from '../../view-models/outings-screen.view-model';
import { OutingDrawerContainer } from './outing-drawer.container';
import { OutingFiltersDrawerContainer } from './outing-filters-drawer.container';
import { OutingLabelsDrawerContainer } from './outing-labels-drawer.container';

type Props = {
    readonly viewModel: Extract<OutingsScreenViewModel, { step: 'PLANNED' }>;
    readonly screen: ReturnType<typeof usePlannedOutingsScreen>;
};

// The three sheets of the list: a new date, the filters, and the labels reached from the filters.
export function OutingSheetsContainer({ viewModel, screen }: Props) {
    const openLabels = () => {
        screen.filtersSheet.close();
        screen.labelsSheet.open();
    };
    return (
        <>
            <OutingDrawerContainer
                target={screen.sheet.target}
                isOpen={screen.sheet.isOpen}
                opening={screen.sheet.opening}
                labels={viewModel.labels}
                onClose={screen.sheet.close}
            />
            <OutingFiltersDrawerContainer
                isOpen={screen.filtersSheet.isOpen}
                opening={screen.filtersSheet.opening}
                labels={viewModel.labels}
                filters={screen.filters}
                onClose={screen.filtersSheet.close}
                onManageLabels={openLabels}
            />
            <OutingLabelsDrawerContainer
                isOpen={screen.labelsSheet.isOpen}
                labels={viewModel.labels}
                useCounts={viewModel.labelUseCounts}
                onClose={screen.labelsSheet.close}
            />
        </>
    );
}
