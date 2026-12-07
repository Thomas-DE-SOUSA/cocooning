import type {
    OutingForm,
    OutingFormInput,
    OutingLabelForm,
    OutingMemoryForm,
    OutingMemoryFormInput,
} from '@cocooning/couple-client-business-logic/outings';
import type { UseFormReturn } from 'react-hook-form';

// The form of the date sheet: what the fields hold, and the date once validated (R3).
export type OutingFormState = UseFormReturn<
    OutingFormInput,
    unknown,
    OutingForm
>;

// The form of « On l'a fait » (R12).
export type OutingMemoryFormState = UseFormReturn<
    OutingMemoryFormInput,
    unknown,
    OutingMemoryForm
>;

export type OutingLabelFormState = UseFormReturn<OutingLabelForm>;
