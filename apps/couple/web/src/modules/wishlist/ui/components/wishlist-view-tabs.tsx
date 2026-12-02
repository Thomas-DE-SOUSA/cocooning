'use client';

import { cn } from '@cocooning/design-system';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishlistViewTab } from '../../view-models/wishlist-screen.view-model';

type Props = { readonly tabs: readonly WishlistViewTab[] };

export const PILL =
    'inline-flex h-11 flex-none items-center rounded-full px-3.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring';
export const PILL_ON = 'border-2 border-label-sage bg-secondary font-bold';
export const PILL_OFF = 'border border-border bg-card font-medium';

// « Mes envies », « Ses envies », « À offrir · N »: the current list is outlined in sage (decision 0060).
export function WishlistViewTabs({ tabs }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <nav
            aria-label={t('views.label')}
            className="-mx-5 flex gap-2 overflow-x-auto px-5"
        >
            {tabs.map((tab) => (
                <Link
                    key={tab.view}
                    href={tab.href}
                    replace
                    aria-current={tab.isCurrent ? 'page' : false}
                    className={cn(PILL, tab.isCurrent ? PILL_ON : PILL_OFF)}
                >
                    {tab.count === null
                        ? t(`views.${tab.view}`)
                        : t('views.giftsCount', { count: tab.count })}
                </Link>
            ))}
        </nav>
    );
}
