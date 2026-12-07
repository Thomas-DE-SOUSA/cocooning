'use client';

import { cn } from '@cocooning/design-system';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingsViewTab } from '../../view-models/outings-screen.view-model';

type Props = { readonly tabs: readonly OutingsViewTab[] };

// The 40 px segment reaches a 48 px touch target through the 4 px padding of its box.
const SEGMENT =
    'relative flex h-10 min-w-0 items-center justify-center rounded-[10px] px-1 text-sm whitespace-nowrap after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:outline-2 focus-visible:outline-ring';

// « Nos dates », « Mes dates », « Souvenirs »: three equal segments, the current one filled in the accent.
export function OutingsViewTabs({ tabs }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <nav
            aria-label={t('views.label')}
            className="grid grid-cols-3 gap-1 rounded-[14px] border border-border bg-card p-1"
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
                    {t(`views.${tab.view}`)}
                </Link>
            ))}
        </nav>
    );
}
