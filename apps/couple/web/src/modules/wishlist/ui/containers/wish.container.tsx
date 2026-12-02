'use client';

import { wishCommandGateway } from '../../gateways';
import { useLeaveDeletedWish } from '../../hooks/use-leave-deleted-wish';
import { useWishCommands } from '../../hooks/use-wish-commands';
import { useWishDrawer } from '../../hooks/use-wish-drawer';
import { useWishFeedback } from '../../hooks/use-wish-feedback';
import type { WishDetail } from '../../view-models/wish-page.view-model';
import { WishOwnerActions } from '../components/wish-owner-actions';
import { WishDetailView } from '../views/wish-detail.view';
import { WishDrawerContainer } from './wish-drawer.container';

type Props = { readonly wish: WishDetail };

// R5, R7: the other claims or lets go; the author edits her wish in the sheet. The page is read again after each.
export function WishContainer({ wish }: Props) {
    const feedback = useWishFeedback({
        onSettled: useLeaveDeletedWish(wish.backHref),
    });
    const commands = useWishCommands({
        gateway: wishCommandGateway,
        ...feedback,
    });
    const drawer = useWishDrawer();
    const { edition } = wish;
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
                        <WishOwnerActions
                            isBusy={commands.isBusy}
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
