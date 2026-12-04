'use client';

import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { useSheetDrawer } from '../../hooks/use-sheet-drawer';
import { WishSheetModeEnum } from '../../view-models/wish-sheet.view-model';
import type { WishlistScreenViewModel } from '../../view-models/wishlist-screen.view-model';
import { NewWishButton } from '../components/new-wish-button';
import { GiftIdeasGridView } from '../views/gift-ideas-grid.view';
import { GiftIdeaDrawerContainer } from './gift-idea-drawer.container';

type Props = {
    readonly viewModel: Extract<WishlistScreenViewModel, { step: 'IDEAS' }>;
};

// R13 to R15: « Mes idées »; each idea opens on its page, « + » adds one (R14).
export function GiftIdeasContainer({ viewModel }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const drawer = useSheetDrawer();
    return (
        <>
            <GiftIdeasGridView
                tabs={viewModel.tabs}
                cards={viewModel.cards}
            />
            <NewWishButton
                label={t('ideas.add')}
                onClick={() => drawer.open({ mode: WishSheetModeEnum.CREATE })}
            />
            <GiftIdeaDrawerContainer
                target={drawer.target}
                isOpen={drawer.isOpen}
                opening={drawer.opening}
                onClose={drawer.close}
            />
        </>
    );
}
