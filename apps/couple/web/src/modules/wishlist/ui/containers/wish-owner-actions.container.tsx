'use client';

import { useWishOwnerActions } from '../../hooks/use-wish-owner-actions';
import type { useWishCommands } from '../../hooks/use-wish-commands';
import type { WishCard } from '../../view-models/wish-card.view-model';
import { WishOwnerActions } from '../components/wish-owner-actions';

type Props = {
    readonly card: WishCard;
    readonly commands: ReturnType<typeof useWishCommands>;
    readonly onEdit: () => void;
};

// The author's actions on one wish, in the long-press sheet or on its page.
export function WishOwnerActionsContainer({ card, commands, onEdit }: Props) {
    const actions = useWishOwnerActions(card.wishId, commands);
    return (
        <WishOwnerActions
            title={card.title}
            isSetAside={card.isSetAside}
            pending={commands.pending}
            isBusy={commands.isBusy}
            isDeletionAsked={actions.isDeletionAsked}
            onSetAside={actions.setAside}
            onRestore={actions.restore}
            onEdit={onEdit}
            onAskDeletion={actions.askDeletion}
            onConfirmDeletion={actions.confirmDeletion}
            onKeep={actions.keep}
        />
    );
}
