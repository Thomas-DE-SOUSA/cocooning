'use client';

import {
    type OutingListMode,
    OutingListModeEnum,
} from '@cocooning/couple-client-business-logic/outings';
import { cn } from '@cocooning/design-system';
import { List, Map as MapIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';

type Props = {
    readonly mode: OutingListMode;
    readonly onChoose: (mode: OutingListMode) => void;
};

const ICONS = {
    [OutingListModeEnum.LIST]: List,
    [OutingListModeEnum.MAP]: MapIcon,
};

// The 40 px segments reach a 48 px touch target through the 3 px padding and the border of their box.
const SEGMENT =
    'relative flex h-10 w-11 items-center justify-center rounded-[10px] after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:outline-2 focus-visible:outline-ring';

// R15: list or map, two icon segments beside the search, the current one filled in the accent.
export function OutingListModeSwitch({ mode, onChoose }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <div
            role="group"
            aria-label={t('mode.label')}
            className="flex h-12 flex-none gap-[3px] rounded-[14px] border border-input bg-card p-[3px]"
        >
            {Object.values(OutingListModeEnum).map((choice) => {
                const Icon = ICONS[choice];
                const isCurrent = choice === mode;
                return (
                    <button
                        key={choice}
                        type="button"
                        aria-label={t(`mode.${choice}`)}
                        aria-pressed={isCurrent}
                        onClick={() => onChoose(choice)}
                        className={cn(
                            SEGMENT,
                            isCurrent
                                ? 'bg-primary text-primary-foreground'
                                : 'text-foreground',
                        )}
                    >
                        <Icon
                            aria-hidden
                            className="size-4.5"
                        />
                    </button>
                );
            })}
        </div>
    );
}
