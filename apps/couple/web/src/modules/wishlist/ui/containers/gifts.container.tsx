'use client';

import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { wishCommandGateway } from '../../gateways';
import { useWishCommands } from '../../hooks/use-wish-commands';
import { WISH_DONE_KEYS, WISH_FAILURE_KEYS } from '../../data/wish-toast-keys';
import { useCommandFeedback } from '../../hooks/use-command-feedback';
import type { GiftRow } from '../../view-models/gift-row.view-model';
import type { WishlistScreenViewModel } from '../../view-models/wishlist-screen.view-model';
import { PurchaseBox } from '../components/purchase-box';
import { GiftsView } from '../views/gifts.view';

type Props = {
    readonly viewModel: Extract<WishlistScreenViewModel, { step: 'GIFTS' }>;
};

// R8: « À offrir »; « Acheté » is ticked or cleared, then the list is read again. R10: no box on a gift set aside.
export function GiftsContainer({ viewModel }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const feedback = useCommandFeedback({
        doneKeys: WISH_DONE_KEYS,
        failureKeys: WISH_FAILURE_KEYS,
        onSettled: null,
    });
    const commands = useWishCommands({
        gateway: wishCommandGateway,
        ...feedback,
    });
    const purchaseBoxOf = (gift: GiftRow) =>
        gift.isSetAside ? null : (
            <PurchaseBox
                label={t('gifts.purchased')}
                isPurchased={gift.purchased}
                isPending={commands.pendingWishId === gift.wishId}
                isBusy={commands.isBusy}
                onToggle={() =>
                    commands.markPurchased(gift.wishId, !gift.purchased)
                }
            />
        );
    return (
        <GiftsView
            tabs={viewModel.tabs}
            summary={viewModel.summary}
            gifts={viewModel.gifts}
            purchaseBoxOf={purchaseBoxOf}
        />
    );
}
