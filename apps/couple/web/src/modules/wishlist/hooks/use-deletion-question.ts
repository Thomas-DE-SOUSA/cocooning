import { useState } from 'react';

// R12, R16: deleting a wish or an idea asks once more.
export function useDeletionQuestion() {
    const [isAsked, setIsAsked] = useState(false);
    return {
        isAsked,
        ask: () => setIsAsked(true),
        keep: () => setIsAsked(false),
    };
}
