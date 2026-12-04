'use client';

import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { useWishlistRefresh } from '../../hooks/use-wishlist-refresh';
import {
    type GiftIdeaPage,
    GiftIdeaPageStepEnum,
} from '../../view-models/gift-idea-page.view-model';
import { WishlistViewEnum } from '../../view-models/wishlist-screen.view-model';
import { WishBackLink } from '../components/wish-back-link';
import { GiftIdeaContainer } from './gift-idea.container';
import { WishlistUnavailableContainer } from './wishlist-unavailable.container';

type Props = { readonly viewModel: NonNullable<GiftIdeaPage['viewModel']> };

// The page of my idea (decision 0066), read again when the PWA comes back to the foreground.
export function GiftIdeaPageContainer({ viewModel }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const refresh = useWishlistRefresh();
    if (viewModel.step === GiftIdeaPageStepEnum.GIFT_IDEA) {
        return <GiftIdeaContainer giftIdea={viewModel.giftIdea} />;
    }
    return (
        <>
            <WishBackLink
                href={viewModel.backHref}
                label={t(`views.${WishlistViewEnum.IDEAS}`)}
            />
            <WishlistUnavailableContainer
                error={viewModel.error}
                onRetry={refresh}
            />
        </>
    );
}
