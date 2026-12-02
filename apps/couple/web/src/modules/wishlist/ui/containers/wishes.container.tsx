'use client';

import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { useWishDrawer } from '../../hooks/use-wish-drawer';
import { useWishLabelFilter } from '../../hooks/use-wish-label-filter';
import { WishSheetModeEnum } from '../../view-models/wish-sheet.view-model';
import {
    type WishlistScreenViewModel,
    WishlistViewEnum,
} from '../../view-models/wishlist-screen.view-model';
import { NewWishButton } from '../components/new-wish-button';
import { WishesGridView } from '../views/wishes-grid.view';
import { WishDrawerContainer } from './wish-drawer.container';

type Props = {
    readonly viewModel: Extract<WishlistScreenViewModel, { step: 'WISHES' }>;
};

// R1, R6: « Mes envies » or « Ses envies », filtered in the browser by a label; « + » adds a wish of mine (R2).
export function WishesContainer({ viewModel }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const filter = useWishLabelFilter(viewModel.cards, viewModel.labels);
    const drawer = useWishDrawer();
    const isMine = viewModel.view === WishlistViewEnum.MINE;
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
                pressHandlersOf={() => null}
            />
            {isMine ? (
                <NewWishButton
                    label={t('add.label')}
                    onClick={() =>
                        drawer.open({ mode: WishSheetModeEnum.CREATE })
                    }
                />
            ) : null}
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
