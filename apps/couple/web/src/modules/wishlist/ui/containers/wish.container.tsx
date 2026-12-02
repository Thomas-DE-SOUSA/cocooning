'use client';

import { wishCommandGateway } from '../../gateways';
import { useLeaveDeletedWish } from '../../hooks/use-leave-deleted-wish';
import { useWishCommands } from '../../hooks/use-wish-commands';
import { useWishFeedback } from '../../hooks/use-wish-feedback';
import type { WishDetail } from '../../view-models/wish-page.view-model';
import { WishDetailView } from '../views/wish-detail.view';

type Props = { readonly wish: WishDetail };

// R7: « Je m'en occupe » and « Je ne m'en occupe plus » from the page; the page is read again after each.
export function WishContainer({ wish }: Props) {
    const feedback = useWishFeedback({
        onSettled: useLeaveDeletedWish(wish.backHref),
    });
    const commands = useWishCommands({
        gateway: wishCommandGateway,
        ...feedback,
    });
    return (
        <WishDetailView
            wish={wish}
            pending={commands.pending}
            isBusy={commands.isBusy}
            onClaim={() => commands.claim(wish.card.wishId)}
            onUnclaim={() => commands.unclaim(wish.card.wishId)}
            ownerActions={null}
        />
    );
}
