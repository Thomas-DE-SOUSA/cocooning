'use client';

import { wishCommandGateway } from '../../gateways';
import { useLeaveDeleted } from '../../hooks/use-leave-deleted';
import { useWishCommands } from '../../hooks/use-wish-commands';
import { useSheetDrawer } from '../../hooks/use-sheet-drawer';
import { WISH_DONE_KEYS, WISH_FAILURE_KEYS } from '../../data/wish-toast-keys';
import { useCommandFeedback } from '../../hooks/use-command-feedback';
import { WishCommandEnum } from '../../view-models/wish-command.view-model';
import type { WishDetail } from '../../view-models/wish-page.view-model';
import { WishDetailView } from '../views/wish-detail.view';
import { WishDrawerContainer } from './wish-drawer.container';
import { WishOwnerActionsContainer } from './wish-owner-actions.container';

type Props = { readonly wish: WishDetail };

// R5, R7, R9, R11, R12: the other claims or lets go; the author edits, sets aside, restores or deletes her wish. The page is read again after each.
export function WishContainer({ wish }: Props) {
    const feedback = useCommandFeedback({
        doneKeys: WISH_DONE_KEYS,
        failureKeys: WISH_FAILURE_KEYS,
        onSettled: useLeaveDeleted(wish.backHref, WishCommandEnum.DELETE),
    });
    const commands = useWishCommands({
        gateway: wishCommandGateway,
        ...feedback,
    });
    const drawer = useSheetDrawer();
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
