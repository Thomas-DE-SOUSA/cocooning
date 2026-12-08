'use client';

import type { OutingListMode } from '@cocooning/couple-client-business-logic/outings';
import { useOutingsRefresh } from '../../hooks/use-outings-refresh';
import type { OutingsMapStyles } from '../../view-models/outings-map.view-model';
import {
    type OutingsScreenViewModel,
    OutingsStepEnum,
} from '../../view-models/outings-screen.view-model';
import { OutingsViewTabs } from '../components/outings-view-tabs';
import { OutingMemoriesContainer } from './outing-memories.container';
import { OutingsUnavailableContainer } from './outings-unavailable.container';
import { PlannedOutingsContainer } from './planned-outings.container';

type Props = {
    readonly viewModel: OutingsScreenViewModel;
    // R15: list or map, read from the address by the page; the styles of the map from the configuration.
    readonly initialMode: OutingListMode;
    readonly mapStyles: OutingsMapStyles;
};

// The Dates tab (decisions 0068, 0070): read again when the PWA comes back to the foreground.
export function OutingsContainer({ viewModel, ...map }: Props) {
    const refresh = useOutingsRefresh();
    if (viewModel.step === OutingsStepEnum.PLANNED) {
        return (
            <PlannedOutingsContainer
                viewModel={viewModel}
                {...map}
            />
        );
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
                <OutingMemoriesContainer
                    sharedMemoryCount={viewModel.sharedMemoryCount}
                    privateMemoryCount={viewModel.privateMemoryCount}
                    memories={viewModel.memories}
                    {...map}
                />
            )}
        </>
    );
}
