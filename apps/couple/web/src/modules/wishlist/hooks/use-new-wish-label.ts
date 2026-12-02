import { useCallback, useState } from 'react';
import type { WishLabelItem } from '../view-models/wish-label.view-model';

// The "Nouvelle étiquette" sheet above the wish sheet. The page is not read again while the wish is being filled (a new
// reading could start another form): the created labels are kept here, and the new one is picked on the wish.
export function useNewWishLabel(onCreated: (label: WishLabelItem) => void) {
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const [created, setCreated] = useState<readonly WishLabelItem[]>([]);
    const close = useCallback(() => setIsOpen(false), []);
    const onDone = useCallback(
        (label: WishLabelItem) => {
            setIsOpen(false);
            setCreated((labels) => [...labels, label]);
            onCreated(label);
        },
        [onCreated],
    );
    return {
        isOpen,
        opening,
        created,
        open: () => {
            setIsOpen(true);
            setOpening((count) => count + 1);
        },
        close,
        onDone,
    };
}
