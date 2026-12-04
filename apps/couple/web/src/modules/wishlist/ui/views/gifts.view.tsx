'use client';

import { Card } from '@cocooning/design-system';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { GiftIdeaCard } from '../../view-models/gift-idea-card.view-model';
import type {
    GiftRow,
    GiftsSummaryView,
} from '../../view-models/gift-row.view-model';
import type { WishlistViewTab } from '../../view-models/wishlist-screen.view-model';
import { GiftItem } from '../components/gift-item';
import { GiftsSection } from '../components/gifts-section';
import { WishlistViewTabs } from '../components/wishlist-view-tabs';

type Props = {
    readonly tabs: readonly WishlistViewTab[];
    readonly summary: GiftsSummaryView;
    readonly gifts: readonly GiftRow[];
    readonly ideas: readonly GiftIdeaCard[];
    readonly purchaseBoxOf: (gift: GiftRow) => ReactNode;
    readonly ideaPurchaseBoxOf: (idea: GiftIdeaCard) => ReactNode;
};

// R8, R15: « À offrir », what is left to buy and its total, then « Dans sa liste » and « Mes idées », each shown only
// with a gift; nothing of it reaches the other (R7, R13).
export function GiftsView({ tabs, summary, gifts, ideas, ...props }: Props) {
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
            {gifts.length === 0 && ideas.length === 0 ? (
                <p className="mx-1 text-muted-foreground">{t('gifts.empty')}</p>
            ) : null}
            {gifts.length === 0 ? null : (
                <GiftsSection
                    id="gifts-from-list"
                    title={t('gifts.fromList')}
                >
                    {gifts.map((gift) => (
                        <GiftItem
                            key={gift.wishId}
                            gift={gift}
                            levelLabel={t(`levels.${gift.desireLevel}`)}
                            purchaseBox={props.purchaseBoxOf(gift)}
                        />
                    ))}
                </GiftsSection>
            )}
            {ideas.length === 0 ? null : (
                <GiftsSection
                    id="gifts-from-ideas"
                    title={t('gifts.fromIdeas')}
                >
                    {ideas.map((idea) => (
                        <GiftItem
                            key={idea.giftIdeaId}
                            gift={idea}
                            levelLabel={t(`ideas.levels.${idea.desireLevel}`)}
                            purchaseBox={props.ideaPurchaseBoxOf(idea)}
                        />
                    ))}
                </GiftsSection>
            )}
        </>
    );
}
