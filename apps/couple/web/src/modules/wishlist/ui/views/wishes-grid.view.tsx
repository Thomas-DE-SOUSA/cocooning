'use client';

import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { LongPressHandlers } from '@/shared/application/long-press/long-press-handlers';
import type { WishCard } from '../../view-models/wish-card.view-model';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import type {
    WishlistView,
    WishlistViewTab,
} from '../../view-models/wishlist-screen.view-model';
import { WishCardItem } from '../components/wish-card-item';
import { WishLabelFilter } from '../components/wish-label-filter';
import { WishlistViewTabs } from '../components/wishlist-view-tabs';

type Props = {
    readonly view: WishlistView;
    readonly tabs: readonly WishlistViewTab[];
    readonly labels: readonly WishLabelItem[];
    readonly labelId: string | null;
    readonly cards: readonly WishCard[];
    readonly isFiltered: boolean;
    readonly onLabelChange: (labelId: string | null) => void;
    readonly pressHandlersOf: (card: WishCard) => LongPressHandlers | null;
};

// R1, R4, R6: « Mes envies » or « Ses envies », filtered by a label, two cards a row.
export function WishesGridView(props: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <>
            <WishlistViewTabs tabs={props.tabs} />
            <WishLabelFilter
                labels={props.labels}
                labelId={props.labelId}
                onChange={props.onLabelChange}
            />
            {props.cards.length === 0 ? (
                <p className="mx-1 text-muted-foreground">
                    {props.isFiltered
                        ? t('grid.emptyFiltered')
                        : t(`grid.empty.${props.view}`)}
                </p>
            ) : (
                <ul
                    aria-label={t(`views.${props.view}`)}
                    className="grid grid-cols-2 gap-3"
                >
                    {props.cards.map((card) => (
                        <WishCardItem
                            key={card.wishId}
                            card={card}
                            levelLabel={t(`levels.${card.desireLevel}`)}
                            takenBadge={
                                card.claimedByMe ? t('card.claimedByMe') : null
                            }
                            pressHandlers={props.pressHandlersOf(card)}
                        />
                    ))}
                </ul>
            )}
        </>
    );
}
