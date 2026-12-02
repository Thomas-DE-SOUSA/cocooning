import 'server-only';
import type { Translator } from '@cocooning/couple-client-business-logic/shared';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import {
    type CreateWishUseCase,
    createWishFormSchema,
    type EditWishUseCase,
} from '@cocooning/couple-client-business-logic/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { CreatedWish } from '../view-models/wish-sheet.view-model';
import { actOnWish, invalidInput } from './wish-commands.service';

export type CreateWishContext = {
    readonly t: Translator;
    readonly createWish: CreateWishUseCase;
};

export type EditWishContext = {
    readonly t: Translator;
    readonly editWish: EditWishUseCase;
};

// core-frontend.md rule 14: the form is validated again by the schema of the sheet (R2, R4, R6).
export async function createWish(
    input: unknown,
    context: CreateWishContext,
): Promise<Result<CreatedWish, ApiError>> {
    const form = createWishFormSchema(context.t).safeParse(input);
    if (!form.success) return fail(invalidInput('Invalid wish form'));
    const wish = await context.createWish.execute(form.data);
    return wish.success ? ok({ wishId: wish.value.wishId }) : wish;
}

// R5: the author sends every detail again.
export async function editWish(
    wishIdInput: unknown,
    input: unknown,
    context: EditWishContext,
): Promise<Result<null, ApiError>> {
    const form = createWishFormSchema(context.t).safeParse(input);
    if (!form.success) return fail(invalidInput('Invalid wish form'));
    return actOnWish(wishIdInput, (wishId) =>
        context.editWish.execute(wishId, form.data),
    );
}
