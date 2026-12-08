'use client';

import type { OutingListMode } from '@cocooning/couple-client-business-logic/outings';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import { OutingListModeSwitch } from './outing-list-mode-switch';

type Props = {
    readonly sharedMemoryCount: number;
    readonly privateMemoryCount: number;
    readonly mode: OutingListMode;
    readonly onChooseMode: (mode: OutingListMode) => void;
};

// R13: « 3 souvenirs ensemble · 1 rien qu'à moi », each part said only when it counts something.
const memoryCountWords = (
    t: TFunction,
    { sharedMemoryCount, privateMemoryCount }: Props,
): string => {
    const together = t('memories.count', { count: sharedMemoryCount });
    if (privateMemoryCount === 0) return together;
    const mine = t('memories.privateCount', { count: privateMemoryCount });
    if (sharedMemoryCount === 0) return mine;
    return t('memories.split', { together, mine });
};

// R12, R13, R15: how many memories we have together and mine alone, and the list or map switch beside it.
export function OutingMemoriesHeader(props: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <div className="flex items-center justify-between gap-2">
            <p className="mx-1 text-[13px] font-semibold text-muted-foreground">
                {memoryCountWords(t, props)}
            </p>
            <OutingListModeSwitch
                mode={props.mode}
                onChoose={props.onChooseMode}
            />
        </div>
    );
}
