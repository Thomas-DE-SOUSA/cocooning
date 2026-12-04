'use client';

import { EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { GiftIdeaCard } from '../../view-models/gift-idea-card.view-model';
import {
    WishlistViewEnum,
    type WishlistViewTab,
} from '../../view-models/wishlist-screen.view-model';
import { WishCardItem } from '../components/wish-card-item';
import { WishlistViewTabs } from '../components/wishlist-view-tabs';

type Props = {
    readonly tabs: readonly WishlistViewTab[];
    readonly cards: readonly GiftIdeaCard[];
};

// R13 to R15: « Mes idées », kept from the other, two cards a row, without label filter (decision 0066).
export function GiftIdeasGridView({ tabs, cards }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <>
            <WishlistViewTabs tabs={tabs} />
            <p className="mx-1 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <EyeOff
                    aria-hidden
                    className="size-3.5 flex-none"
                />
                {t('ideas.secret')}
            </p>
            {cards.length === 0 ? (
                <p className="mx-1 text-muted-foreground">{t('ideas.empty')}</p>
            ) : (
                <ul
                    aria-label={t(`views.${WishlistViewEnum.IDEAS}`)}
                    className="grid grid-cols-2 gap-3"
                >
                    {cards.map((card) => (
                        <WishCardItem
                            key={card.giftIdeaId}
                            card={card}
                            levelLabel={t(`ideas.levels.${card.desireLevel}`)}
                            takenBadge={
                                card.planned ? t('ideas.planned') : null
                            }
                            pressHandlers={null}
                        />
                    ))}
                </ul>
            )}
        </>
    );
}
