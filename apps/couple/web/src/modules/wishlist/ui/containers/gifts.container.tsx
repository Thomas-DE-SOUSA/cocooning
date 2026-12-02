'use client';

import type { WishlistScreenViewModel } from '../../view-models/wishlist-screen.view-model';
import { GiftsView } from '../views/gifts.view';

type Props = {
    readonly viewModel: Extract<WishlistScreenViewModel, { step: 'GIFTS' }>;
};

// R8: « À offrir ».
export function GiftsContainer({ viewModel }: Props) {
    return (
        <GiftsView
            tabs={viewModel.tabs}
            summary={viewModel.summary}
            gifts={viewModel.gifts}
            purchaseBoxOf={() => null}
        />
    );
}
