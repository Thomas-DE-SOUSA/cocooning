'use client';

import { cn } from '@cocooning/design-system';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishlistViewTab } from '../../view-models/wishlist-screen.view-model';

type Props = { readonly tabs: readonly WishlistViewTab[] };

// The 40 px segment reaches a 48 px touch target through the 4 px padding of its box.
const SEGMENT =
    'relative flex h-10 min-w-0 items-center justify-center rounded-lg px-1 text-sm whitespace-nowrap after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:outline-2 focus-visible:outline-ring';

// « Mes envies », « Ses envies », « À offrir · N »: three equal segments that fit the screen, the current one filled in
// the accent (decision 0063).
export function WishlistViewTabs({ tabs }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <nav
            aria-label={t('views.label')}
            className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1"
        >
            {tabs.map((tab) => (
                <Link
                    key={tab.view}
                    href={tab.href}
                    replace
                    aria-current={tab.isCurrent ? 'page' : false}
                    className={cn(
                        SEGMENT,
                        tab.isCurrent
                            ? 'bg-primary font-bold text-primary-foreground'
                            : 'font-medium text-foreground',
                    )}
                >
                    {tab.count === null
                        ? t(`views.${tab.view}`)
                        : t('views.giftsCount', { count: tab.count })}
                </Link>
            ))}
        </nav>
    );
}
