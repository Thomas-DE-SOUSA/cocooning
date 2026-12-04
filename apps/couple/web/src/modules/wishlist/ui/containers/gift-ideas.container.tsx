'use client';

import type { WishlistScreenViewModel } from '../../view-models/wishlist-screen.view-model';
import { GiftIdeasGridView } from '../views/gift-ideas-grid.view';

type Props = {
    readonly viewModel: Extract<WishlistScreenViewModel, { step: 'IDEAS' }>;
};

// R13 to R15: « Mes idées »; each idea opens on its page.
export function GiftIdeasContainer({ viewModel }: Props) {
    return (
        <GiftIdeasGridView
            tabs={viewModel.tabs}
            cards={viewModel.cards}
        />
    );
}
