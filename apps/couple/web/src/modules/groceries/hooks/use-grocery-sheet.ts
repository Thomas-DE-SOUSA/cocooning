import { useCallback, useState } from 'react';
import {
    type GrocerySheetState,
    type GrocerySheetStep,
    GrocerySheetStepEnum,
} from '../view-models/grocery-list-screen.view-model';

const ADD: GrocerySheetStep = { kind: GrocerySheetStepEnum.ADD };

// The add sheet of a list: it opens on typing, goes to « Nouveau produit » and back; each opening starts fresh (the
// container keys its content by `opening`).
export function useGrocerySheet(): GrocerySheetState {
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const [step, setStep] = useState<GrocerySheetStep>(ADD);
    const open = useCallback(() => {
        setStep(ADD);
        setIsOpen(true);
        setOpening((count) => count + 1);
    }, []);
    return {
        isOpen,
        opening,
        step,
        open,
        close: useCallback(() => setIsOpen(false), []),
        toNewProduct: useCallback(
            (name: string) =>
                setStep({ kind: GrocerySheetStepEnum.NEW_PRODUCT, name }),
            [],
        ),
        backToAdd: useCallback(() => setStep(ADD), []),
    };
}
