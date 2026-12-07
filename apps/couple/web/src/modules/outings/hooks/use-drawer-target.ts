import { useCallback, useState } from 'react';

// The target stays while the sheet slides down; each opening starts a new form (the container keys it by `opening`).
export function useDrawerTarget<T>() {
    const [target, setTarget] = useState<T | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const open = useCallback((next: T) => {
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
