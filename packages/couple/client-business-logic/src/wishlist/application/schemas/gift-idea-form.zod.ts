import type { z } from 'zod';
import type { Translator } from '../../../shared/translator';
import { createWishFormSchema } from './wish-form.zod';

// R14: the card of a wish without its label, same bounds and same messages (decision 0067).
export const createGiftIdeaFormSchema = (t: Translator) =>
    createWishFormSchema(t).omit({ labelId: true });

export type GiftIdeaForm = z.output<
    ReturnType<typeof createGiftIdeaFormSchema>
>;

export type GiftIdeaFormInput = z.input<
    ReturnType<typeof createGiftIdeaFormSchema>
>;
