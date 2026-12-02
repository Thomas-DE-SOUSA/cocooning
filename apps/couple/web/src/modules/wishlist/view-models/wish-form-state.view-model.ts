import type {
    WishForm,
    WishFormInput,
} from '@cocooning/couple-client-business-logic/wishlist';
import type { UseFormReturn } from 'react-hook-form';

// The form of the wish sheet: what the fields hold, and the wish once validated (R2).
export type WishFormState = UseFormReturn<WishFormInput, unknown, WishForm>;
