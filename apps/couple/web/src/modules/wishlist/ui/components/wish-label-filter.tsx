'use client';

import { cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import { TINT_DOT } from './wish-tint-classes';

type Props = {
    readonly labels: readonly WishLabelItem[];
    readonly labelId: string | null;
    readonly onChange: (labelId: string | null) => void;
};

// A 32 px tag drawn apart from the views above (decision 0063); its hit area grows to 44 px without changing its look.
const TAG =
    'relative inline-flex h-8 flex-none items-center gap-1.5 rounded-sm border px-2.5 text-[13px] font-semibold after:absolute after:inset-x-0 after:-inset-y-1.5 focus-visible:outline-2 focus-visible:outline-ring';

const tagClass = (isOn: boolean) =>
    cn(
        TAG,
        isOn
            ? 'border-foreground bg-foreground text-background'
            : 'border-dashed border-input bg-transparent text-foreground',
    );

// R6: « Toutes », then one tag per label of the couple; nothing to filter without a label. The row scrolls sideways
// without a scrollbar, its vertical padding keeps the grown hit areas inside.
export function WishLabelFilter({ labels, labelId, onChange }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    if (labels.length === 0) return null;
    return (
        <div
            role="group"
            aria-label={t('filter.label')}
            className="-mx-5 -my-1.5 flex gap-1.5 overflow-x-auto px-5 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
            <button
                type="button"
                aria-pressed={labelId === null}
                onClick={() => onChange(null)}
                className={tagClass(labelId === null)}
            >
                {t('filter.all')}
            </button>
            {labels.map((label) => (
                <button
                    key={label.wishLabelId}
                    type="button"
                    aria-pressed={labelId === label.wishLabelId}
                    onClick={() => onChange(label.wishLabelId)}
                    className={tagClass(labelId === label.wishLabelId)}
                >
                    <span
                        aria-hidden
                        className={cn(
                            'size-2 flex-none rounded-full',
                            TINT_DOT[label.color],
                        )}
                    />
                    {label.name}
                </button>
            ))}
        </div>
    );
}
