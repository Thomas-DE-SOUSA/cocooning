'use client';

import {
    type OutingListMode,
    OutingListModeEnum,
} from '@cocooning/couple-client-business-logic/outings';
import { useOutingListMode } from '../../hooks/use-outing-list-mode';
import type { OutingMemoryCard } from '../../view-models/outing-memory-card.view-model';
import type { OutingsMapStyles } from '../../view-models/outings-map.view-model';
import { OutingsViewEnum } from '../../view-models/outings-screen.view-model';
import { OutingMemoriesHeader } from '../components/outing-memories-header';
import { OutingMemoriesView } from '../views/outing-memories.view';
import { OutingMemoriesMapContainer } from './outing-memories-map.container';

type Props = {
    readonly sharedMemoryCount: number;
    readonly privateMemoryCount: number;
    readonly memories: readonly OutingMemoryCard[];
    readonly initialMode: OutingListMode;
    readonly mapStyles: OutingsMapStyles;
};

// R12, R15: « Souvenirs » as a list or, like « Nos dates », as a map; no switch before the first memory.
export function OutingMemoriesContainer({ memories, ...props }: Props) {
    const mode = useOutingListMode(OutingsViewEnum.MEMORIES, props.initialMode);
    if (memories.length === 0)
        return <OutingMemoriesView memories={memories} />;
    return (
        <>
            <OutingMemoriesHeader
                sharedMemoryCount={props.sharedMemoryCount}
                privateMemoryCount={props.privateMemoryCount}
                mode={mode.mode}
                onChooseMode={mode.choose}
            />
            {mode.mode === OutingListModeEnum.MAP ? (
                <OutingMemoriesMapContainer
                    styles={props.mapStyles}
                    memories={memories}
                />
            ) : (
                <OutingMemoriesView memories={memories} />
            )}
        </>
    );
}
