import { useCallback, useState } from 'react';

// The height of an element on the phone, kept up to date; null until it is laid out (decision 0084: the lanes of a
// week of the grid).
export function useElementHeight() {
    const [height, setHeight] = useState<number | null>(null);
    const ref = useCallback((element: HTMLElement | null) => {
        if (element === null) return;
        const observer = new ResizeObserver(([entry]) => {
            if (entry !== undefined) setHeight(entry.contentRect.height);
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return { ref, height };
}
