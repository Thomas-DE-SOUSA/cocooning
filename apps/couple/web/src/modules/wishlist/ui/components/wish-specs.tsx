'use client';

import { cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishDetail } from '../../view-models/wish-page.view-model';

type Props = { readonly specs: NonNullable<WishDetail['specs']> };

// R2: pointure, taille, couleur side by side; a missing one shows a dash.
export function WishSpecs({ specs }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <dl className="grid grid-cols-3 rounded-2xl border border-border bg-card">
            {specs.map(({ spec, value }, index) => (
                <div
                    key={spec}
                    className={cn(
                        'flex min-w-0 flex-col gap-1 px-3.5 py-3',
                        index === 0 ? null : 'border-l border-border',
                    )}
                >
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {t(`detail.specs.${spec}`)}
                    </dt>
                    <dd className="truncate font-semibold">
                        {value ?? t('detail.specs.none')}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
