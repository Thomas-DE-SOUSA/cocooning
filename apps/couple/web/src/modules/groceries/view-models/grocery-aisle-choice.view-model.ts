import type {
    GroceryAisleForm,
    GroceryAisleFormInput,
} from '@cocooning/couple-client-business-logic/groceries';
import type { UseFormReturn } from 'react-hook-form';

// An aisle a product can be put in (R5, R6).
export type GroceryAisleOption = {
    readonly aisleId: string;
    readonly name: string;
};

// « ＋ Nouveau rayon » under the chips: a name typed on the spot (R8).
export type NewGroceryAisleSlot = {
    readonly form: UseFormReturn<
        GroceryAisleFormInput,
        unknown,
        GroceryAisleForm
    >;
    readonly isOpen: boolean;
    readonly isPending: boolean;
    readonly onOpen: () => void;
    readonly onCancel: () => void;
    readonly onCreate: (form: GroceryAisleForm) => void;
};
