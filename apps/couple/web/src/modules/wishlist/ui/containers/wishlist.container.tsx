'use client';

import { useWishlistRefresh } from '../../hooks/use-wishlist-refresh';
import {
    type WishlistScreenViewModel,
    WishlistStepEnum,
} from '../../view-models/wishlist-screen.view-model';
import { WishlistViewTabs } from '../components/wishlist-view-tabs';
import { GiftIdeasContainer } from './gift-ideas.container';
import { GiftsContainer } from './gifts.container';
import { WishesContainer } from './wishes.container';
import { WishlistUnavailableContainer } from './wishlist-unavailable.container';

type Props = { readonly viewModel: WishlistScreenViewModel };

// The Wishlist tab (decisions 0062, 0063): read again when the PWA comes back to the foreground.
export function WishlistContainer({ viewModel }: Props) {
    const refresh = useWishlistRefresh();
    if (viewModel.step === WishlistStepEnum.UNAVAILABLE) {
        return (
            <>
                <WishlistViewTabs tabs={viewModel.tabs} />
                <WishlistUnavailableContainer
                    error={viewModel.error}
                    onRetry={refresh}
                />
            </>
        );
    }
    if (viewModel.step === WishlistStepEnum.IDEAS) {
        return <GiftIdeasContainer viewModel={viewModel} />;
    }
    if (viewModel.step === WishlistStepEnum.GIFTS) {
        return <GiftsContainer viewModel={viewModel} />;
    }
    return <WishesContainer viewModel={viewModel} />;
}
