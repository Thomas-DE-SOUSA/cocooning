'use client';

import { useOutingsRefresh } from '../../hooks/use-outings-refresh';
import {
    type OutingsScreenViewModel,
    OutingsStepEnum,
} from '../../view-models/outings-screen.view-model';
import { OutingsViewTabs } from '../components/outings-view-tabs';
import { OutingMemoriesView } from '../views/outing-memories.view';
import { OutingsUnavailableContainer } from './outings-unavailable.container';
import { PlannedOutingsContainer } from './planned-outings.container';

type Props = { readonly viewModel: OutingsScreenViewModel };

// The Dates tab (decisions 0068, 0070): read again when the PWA comes back to the foreground.
export function OutingsContainer({ viewModel }: Props) {
    const refresh = useOutingsRefresh();
    if (viewModel.step === OutingsStepEnum.PLANNED) {
        return <PlannedOutingsContainer viewModel={viewModel} />;
    }
    return (
        <>
            <OutingsViewTabs tabs={viewModel.tabs} />
            {viewModel.step === OutingsStepEnum.UNAVAILABLE ? (
                <OutingsUnavailableContainer
                    error={viewModel.error}
                    onRetry={refresh}
                />
            ) : (
                <OutingMemoriesView
                    memoryCount={viewModel.memoryCount}
                    memories={viewModel.memories}
                />
            )}
        </>
    );
}
