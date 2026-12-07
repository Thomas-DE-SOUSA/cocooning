import { useCallback, useState } from 'react';

// A sheet without a target (the filters, the labels); each opening starts afresh (the container keys it by `opening`).
export function useDrawerOpen() {
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    return {
        isOpen,
        opening,
        open: useCallback(() => {
            setIsOpen(true);
            setOpening((count) => count + 1);
        }, []),
        close: useCallback(() => setIsOpen(false), []),
    };
}
