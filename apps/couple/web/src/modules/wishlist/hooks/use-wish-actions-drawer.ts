import { useCallback, useState } from 'react';
import type { WishCard } from '../view-models/wish-card.view-model';

// The wish of the long-press sheet stays while the sheet slides down; each opening starts afresh (keyed by `opening`).
export function useWishActionsDrawer() {
    const [card, setCard] = useState<WishCard | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const open = useCallback((next: WishCard) => {
        setCard(next);
        setIsOpen(true);
        setOpening((count) => count + 1);
    }, []);
    return {
        card,
        isOpen,
        opening,
        open,
        close: useCallback(() => setIsOpen(false), []),
    };
}
