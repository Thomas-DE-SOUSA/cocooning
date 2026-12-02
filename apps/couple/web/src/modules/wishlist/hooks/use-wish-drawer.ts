import { useCallback, useState } from 'react';
import type { WishSheetTarget } from '../view-models/wish-sheet.view-model';

// The target stays while the sheet slides down; each opening starts a new form (the container keys it by `opening`).
export function useWishDrawer() {
    const [target, setTarget] = useState<WishSheetTarget | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const open = useCallback((next: WishSheetTarget) => {
        setTarget(next);
        setIsOpen(true);
        setOpening((count) => count + 1);
    }, []);
    return {
        target,
        isOpen,
        opening,
        open,
        close: useCallback(() => setIsOpen(false), []),
    };
}
