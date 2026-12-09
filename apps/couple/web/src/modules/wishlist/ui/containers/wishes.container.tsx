'use client';

import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { useLongPress } from '@/shared/application/long-press/use-long-press';
import { useWishActionsDrawer } from '../../hooks/use-wish-actions-drawer';
import { useSheetDrawer } from '../../hooks/use-sheet-drawer';
import { useWishLabelFilter } from '../../hooks/use-wish-label-filter';
import type { WishCard } from '../../view-models/wish-card.view-model';
import { WishSheetModeEnum } from '../../view-models/wish-sheet.view-model';
import {
    type WishlistScreenViewModel,
    WishlistViewEnum,
} from '../../view-models/wishlist-screen.view-model';
import { NewWishButton } from '../components/new-wish-button';
import { WishesGridView } from '../views/wishes-grid.view';
import { WishActionsDrawerContainer } from './wish-actions-drawer.container';
import { WishDrawerContainer } from './wish-drawer.container';

type Props = {
    readonly viewModel: Extract<WishlistScreenViewModel, { step: 'WISHES' }>;
};

// R1, R6: « Mes envies » or « Ses envies », filtered in the browser by a label; « + » adds a wish of mine (R2) and a
// long press on one of mine opens its actions (R9, R11, R12, decision 0062).
export function WishesContainer({ viewModel }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const filter = useWishLabelFilter(viewModel.cards, viewModel.labels);
    const drawer = useSheetDrawer();
    const actions = useWishActionsDrawer();
    const isMine = viewModel.view === WishlistViewEnum.MINE;
    const bindLongPress = useLongPress((wishId) => {
        const card = viewModel.cards.find((item) => item.wishId === wishId);
        if (card !== undefined) actions.open(card);
    });
    const editFromActions = (card: WishCard) => {
        actions.close();
        if (card.edition !== null) drawer.open(card.edition);
    };
    return (
        <>
            <WishesGridView
                view={viewModel.view}
                tabs={viewModel.tabs}
                labels={viewModel.labels}
                labelId={filter.labelId}
                cards={filter.cards}
                isFiltered={filter.labelId !== null}
                onLabelChange={filter.choose}
                pressHandlersOf={(card) =>
                    isMine && card.edition !== null
                        ? bindLongPress(card.wishId)
                        : null
                }
            />
            {isMine ? (
                <NewWishButton
                    label={t('add.label')}
                    onClick={() =>
                        drawer.open({ mode: WishSheetModeEnum.CREATE })
                    }
                />
            ) : null}
            <WishActionsDrawerContainer
                card={actions.card}
                isOpen={actions.isOpen}
                opening={actions.opening}
                onClose={actions.close}
                onEdit={editFromActions}
            />
            <WishDrawerContainer
                target={drawer.target}
                isOpen={drawer.isOpen}
                opening={drawer.opening}
                labels={viewModel.labels}
                onClose={drawer.close}
            />
        </>
    );
}
