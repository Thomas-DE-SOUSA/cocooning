import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { useCallback, useState } from 'react';

// The « Nouvelle étiquette » sheet above the date sheet. The page is not read again while the date is being filled (a
// new reading could start another form): the created labels are kept here, and the new one is picked on the date.
export function useNewOutingLabel(
    onCreated: (label: OutingLabelResponse) => void,
) {
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const [created, setCreated] = useState<readonly OutingLabelResponse[]>([]);
    const close = useCallback(() => setIsOpen(false), []);
    const onDone = useCallback(
        (label: OutingLabelResponse) => {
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
