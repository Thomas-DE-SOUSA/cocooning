'use client';

import { wishCommandGateway } from '../../gateways';
import { useLeaveDeletedWish } from '../../hooks/use-leave-deleted-wish';
import { useWishCommands } from '../../hooks/use-wish-commands';
import { useWishDrawer } from '../../hooks/use-wish-drawer';
import { useWishFeedback } from '../../hooks/use-wish-feedback';
import type { WishDetail } from '../../view-models/wish-page.view-model';
import { WishDetailView } from '../views/wish-detail.view';
import { WishDrawerContainer } from './wish-drawer.container';
import { WishOwnerActionsContainer } from './wish-owner-actions.container';

type Props = { readonly wish: WishDetail };

// R5, R7, R9, R11, R12: the other claims or lets go; the author edits, sets aside, restores or deletes her wish. The page is read again after each.
export function WishContainer({ wish }: Props) {
    const feedback = useWishFeedback({
        onSettled: useLeaveDeletedWish(wish.backHref),
    });
    const commands = useWishCommands({
        gateway: wishCommandGateway,
        ...feedback,
    });
    const drawer = useWishDrawer();
    const { edition } = wish.card;
    return (
        <>
            <WishDetailView
                wish={wish}
                pending={commands.pending}
                isBusy={commands.isBusy}
                onClaim={() => commands.claim(wish.card.wishId)}
                onUnclaim={() => commands.unclaim(wish.card.wishId)}
                ownerActions={
                    edition === null ? null : (
                        <WishOwnerActionsContainer
                            card={wish.card}
                            commands={commands}
                            onEdit={() => drawer.open(edition)}
                        />
                    )
                }
            />
            <WishDrawerContainer
                target={drawer.target}
                isOpen={drawer.isOpen}
                opening={drawer.opening}
                labels={wish.labels}
                onClose={drawer.close}
            />
        </>
    );
}
