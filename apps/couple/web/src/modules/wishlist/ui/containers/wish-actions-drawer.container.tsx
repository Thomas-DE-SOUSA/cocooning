'use client';

import { Drawer } from '@cocooning/design-system';
import { wishCommandGateway } from '../../gateways';
import { useWishCommands } from '../../hooks/use-wish-commands';
import { WISH_DONE_KEYS, WISH_FAILURE_KEYS } from '../../data/wish-toast-keys';
import { useCommandFeedback } from '../../hooks/use-command-feedback';
import type { WishCard } from '../../view-models/wish-card.view-model';
import { WishActionsSheetView } from '../views/wish-actions-sheet.view';
import { WishOwnerActionsContainer } from './wish-owner-actions.container';

type Props = {
    readonly card: WishCard | null;
    readonly isOpen: boolean;
    readonly opening: number;
    readonly onClose: () => void;
    readonly onEdit: (card: WishCard) => void;
};

// R9, R11, R12: the long-press sheet of my wish; it closes after a command, and the grid is read again.
export function WishActionsDrawerContainer({
    card,
    isOpen,
    opening,
    onClose,
    onEdit,
}: Props) {
    const feedback = useCommandFeedback({
        doneKeys: WISH_DONE_KEYS,
        failureKeys: WISH_FAILURE_KEYS,
        onSettled: onClose,
    });
    const commands = useWishCommands({
        gateway: wishCommandGateway,
        ...feedback,
    });
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {card === null ? null : (
                <WishActionsSheetView
                    card={card}
                    actions={
                        <WishOwnerActionsContainer
                            key={opening}
                            card={card}
                            commands={commands}
                            onEdit={() => onEdit(card)}
                        />
                    }
                />
            )}
        </Drawer>
    );
}
