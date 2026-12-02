'use client';

import { Card } from '@cocooning/design-system';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type {
    GiftRow,
    GiftsSummaryView,
} from '../../view-models/gift-row.view-model';
import type { WishlistViewTab } from '../../view-models/wishlist-screen.view-model';
import { GiftItem } from '../components/gift-item';
import { WishlistViewTabs } from '../components/wishlist-view-tabs';

type Props = {
    readonly tabs: readonly WishlistViewTab[];
    readonly summary: GiftsSummaryView;
    readonly gifts: readonly GiftRow[];
    readonly purchaseBoxOf: (gift: GiftRow) => ReactNode;
};

// R8: « À offrir », what is left to buy and its total, then each gift; nothing of it reaches the other (R7).
export function GiftsView({ tabs, summary, gifts, purchaseBoxOf }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <>
            <WishlistViewTabs tabs={tabs} />
            <Card className="flex flex-row items-center justify-between px-4 py-3.5">
                <span className="flex flex-col gap-0.5">
                    <span className="font-bold">
                        {t('gifts.toBuy', { count: summary.toBuyCount })}
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {t('gifts.bought', { count: summary.boughtCount })}
                    </span>
                </span>
                <span className="font-display text-2xl font-semibold">
                    {summary.totalLeft}
                </span>
            </Card>
            <p className="mx-1 text-sm text-muted-foreground">
                {t('gifts.secret')}
            </p>
            {gifts.length === 0 ? (
                <p className="mx-1 text-muted-foreground">{t('gifts.empty')}</p>
            ) : (
                <ul
                    aria-label={t('views.GIFTS')}
                    className="flex flex-col gap-2.5"
                >
                    {gifts.map((gift) => (
                        <GiftItem
                            key={gift.wishId}
                            gift={gift}
                            purchaseBox={purchaseBoxOf(gift)}
                        />
                    ))}
                </ul>
            )}
        </>
    );
}
