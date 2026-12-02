'use client';

import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { useWishlistRefresh } from '../../hooks/use-wishlist-refresh';
import {
    type WishPage,
    WishPageStepEnum,
} from '../../view-models/wish-page.view-model';
import { WishlistViewEnum } from '../../view-models/wishlist-screen.view-model';
import { WishBackLink } from '../components/wish-back-link';
import { WishContainer } from './wish.container';
import { WishlistUnavailableContainer } from './wishlist-unavailable.container';

type Props = { readonly viewModel: NonNullable<WishPage['viewModel']> };

// The page of a wish (decision 0062), read again when the PWA comes back to the foreground.
export function WishPageContainer({ viewModel }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const refresh = useWishlistRefresh();
    if (viewModel.step === WishPageStepEnum.WISH) {
        return <WishContainer wish={viewModel.wish} />;
    }
    return (
        <>
            <WishBackLink
                href={viewModel.backHref}
                label={t(`views.${WishlistViewEnum.MINE}`)}
            />
            <WishlistUnavailableContainer
                error={viewModel.error}
                onRetry={refresh}
            />
        </>
    );
}
