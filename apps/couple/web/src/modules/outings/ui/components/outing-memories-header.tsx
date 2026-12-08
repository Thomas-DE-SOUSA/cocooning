'use client';

import type { OutingListMode } from '@cocooning/couple-client-business-logic/outings';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import { OutingListModeSwitch } from './outing-list-mode-switch';

type Props = {
    readonly memoryCount: number;
    readonly mode: OutingListMode;
    readonly onChooseMode: (mode: OutingListMode) => void;
};

// R12, R15: how many memories we have together, and the list or map switch beside it.
export function OutingMemoriesHeader({
    memoryCount,
    mode,
    onChooseMode,
}: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <div className="flex items-center justify-between gap-2">
            <p className="mx-1 text-[13px] font-semibold text-muted-foreground">
                {t('memories.count', { count: memoryCount })}
            </p>
            <OutingListModeSwitch
                mode={mode}
                onChoose={onChooseMode}
            />
        </div>
    );
}
