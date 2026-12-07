import { useState } from 'react';

// Deleting a date asks once more.
export function useDeletionQuestion() {
    const [isAsked, setIsAsked] = useState(false);
    return {
        isAsked,
        ask: () => setIsAsked(true),
        keep: () => setIsAsked(false),
    };
}
