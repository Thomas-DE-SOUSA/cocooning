'use client';

import { useWishLabelFilter } from '../../hooks/use-wish-label-filter';
import type { WishlistScreenViewModel } from '../../view-models/wishlist-screen.view-model';
import { WishesGridView } from '../views/wishes-grid.view';

type Props = {
    readonly viewModel: Extract<WishlistScreenViewModel, { step: 'WISHES' }>;
};

// R1, R6: « Mes envies » or « Ses envies », filtered in the browser by a label.
export function WishesContainer({ viewModel }: Props) {
    const filter = useWishLabelFilter(viewModel.cards, viewModel.labels);
    return (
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
    );
}
