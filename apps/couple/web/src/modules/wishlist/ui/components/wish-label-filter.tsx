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

const CHIP =
    'inline-flex h-11 flex-none items-center gap-1.5 rounded-full px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring';

const chipClass = (isOn: boolean) =>
    cn(
        CHIP,
        isOn
            ? 'border-2 border-label-sage bg-secondary font-bold'
            : 'border border-border bg-card font-medium',
    );

// R6: « Toutes », then one chip per label of the couple; nothing to filter without a label.
export function WishLabelFilter({ labels, labelId, onChange }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    if (labels.length === 0) return null;
    return (
        <div
            role="group"
            aria-label={t('filter.label')}
            className="-mx-5 flex gap-1.5 overflow-x-auto px-5"
        >
            <button
                type="button"
                aria-pressed={labelId === null}
                onClick={() => onChange(null)}
                className={chipClass(labelId === null)}
            >
                {t('filter.all')}
            </button>
            {labels.map((label) => (
                <button
                    key={label.wishLabelId}
                    type="button"
                    aria-pressed={labelId === label.wishLabelId}
                    onClick={() => onChange(label.wishLabelId)}
                    className={chipClass(labelId === label.wishLabelId)}
                >
                    <span
                        aria-hidden
                        className={cn(
                            'size-2 rounded-full',
                            TINT_DOT[label.color],
                        )}
                    />
                    {label.name}
                </button>
            ))}
        </div>
    );
}
