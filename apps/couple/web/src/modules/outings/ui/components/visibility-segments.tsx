'use client';

import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import { cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';

type Props = {
    // null: none chosen yet.
    readonly value: OutingVisibility | null;
    readonly order: readonly OutingVisibility[];
    readonly labelledBy: string;
    readonly describedBy: string | null;
    // R2, R13: a choice the date cannot take, shown greyed.
    readonly lockedChoice: OutingVisibility | null;
    readonly onChoose: (visibility: OutingVisibility) => void;
};

// R1, R13: « Pour nous deux » or « Rien que pour moi », two segments of one radio group.
export function VisibilitySegments({ value, order, ...props }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <div
            role="radiogroup"
            aria-labelledby={props.labelledBy}
            aria-describedby={
                props.describedBy === null ? undefined : props.describedBy
            }
            className="grid h-12 grid-cols-2 gap-1 rounded-[14px] border border-border bg-card p-1"
        >
            {order.map((visibility) => {
                const isChecked = value === visibility;
                return (
                    <button
                        key={visibility}
                        type="button"
                        role="radio"
                        aria-checked={isChecked}
                        disabled={
                            visibility === props.lockedChoice && !isChecked
                        }
                        onClick={() => props.onChoose(visibility)}
                        className={cn(
                            'rounded-[10px] text-sm focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50',
                            isChecked
                                ? 'bg-primary font-bold text-primary-foreground'
                                : 'text-foreground',
                        )}
                    >
                        {t(`visibility.${visibility}`)}
                    </button>
                );
            })}
        </div>
    );
}
