'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';

type Props = { readonly listHref: string };

// « Rayons »: back to the list it was opened from, or « OK », then the title and what the aisles are.
export function GroceryAislesHeader({ listHref }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <header className="flex flex-col gap-1">
            <div className="flex min-h-11 items-center justify-between">
                <Link
                    href={listHref}
                    aria-label={t('aisles.back')}
                    className="-ml-3 inline-flex size-11 items-center justify-center text-primary"
                >
                    <ChevronLeft
                        aria-hidden="true"
                        className="size-6"
                    />
                </Link>
                <Link
                    href={listHref}
                    className="inline-flex min-h-11 items-center px-2 font-semibold text-primary"
                >
                    {t('aisles.done')}
                </Link>
            </div>
            <h1 className="text-3xl font-semibold">{t('aisles.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('aisles.hint')}</p>
        </header>
    );
}
