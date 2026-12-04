'use client';

import { useTranslation } from 'react-i18next';
import {
    GIFT_IDEA_DONE_KEYS,
    GIFT_IDEA_FAILURE_KEYS,
} from '../../data/gift-idea-toast-keys';
import { WISH_DONE_KEYS, WISH_FAILURE_KEYS } from '../../data/wish-toast-keys';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { giftIdeaCommandGateway, wishCommandGateway } from '../../gateways';
import { useCommandFeedback } from '../../hooks/use-command-feedback';
import { useGiftIdeaCommands } from '../../hooks/use-gift-idea-commands';
import { useWishCommands } from '../../hooks/use-wish-commands';
import type { WishlistScreenViewModel } from '../../view-models/wishlist-screen.view-model';
import { PurchaseBox } from '../components/purchase-box';
import { GiftsView } from '../views/gifts.view';

type Props = {
    readonly viewModel: Extract<WishlistScreenViewModel, { step: 'GIFTS' }>;
};

// R8, R15: « À offrir »; « Acheté » is ticked or cleared on a claimed wish or a planned idea, one at a time, then the
// list is read again. R10: no box on a gift set aside.
export function GiftsContainer({ viewModel }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const wishes = useWishCommands({
        gateway: wishCommandGateway,
        ...useCommandFeedback({
            doneKeys: WISH_DONE_KEYS,
            failureKeys: WISH_FAILURE_KEYS,
            onSettled: null,
        }),
    });
    const ideas = useGiftIdeaCommands({
        gateway: giftIdeaCommandGateway,
        ...useCommandFeedback({
            doneKeys: GIFT_IDEA_DONE_KEYS,
            failureKeys: GIFT_IDEA_FAILURE_KEYS,
            onSettled: null,
        }),
    });
    const isBusy = wishes.isBusy || ideas.isBusy;
    return (
        <GiftsView
            tabs={viewModel.tabs}
            summary={viewModel.summary}
            gifts={viewModel.gifts}
            ideas={viewModel.ideas}
            purchaseBoxOf={(gift) =>
                gift.isSetAside ? null : (
                    <PurchaseBox
                        label={t('gifts.purchased')}
                        isPurchased={gift.purchased}
                        isPending={wishes.pendingWishId === gift.wishId}
                        isBusy={isBusy}
                        onToggle={() =>
                            wishes.markPurchased(gift.wishId, !gift.purchased)
                        }
                    />
                )
            }
            ideaPurchaseBoxOf={(idea) => (
                <PurchaseBox
                    label={t('gifts.purchased')}
                    isPurchased={idea.purchased}
                    isPending={ideas.pendingGiftIdeaId === idea.giftIdeaId}
                    isBusy={isBusy}
                    onToggle={() =>
                        ideas.markPurchased(idea.giftIdeaId, !idea.purchased)
                    }
                />
            )}
        />
    );
}
