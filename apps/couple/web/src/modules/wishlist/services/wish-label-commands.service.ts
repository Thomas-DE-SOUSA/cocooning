import 'server-only';
import type {
    ApiError,
    Translator,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type CreateWishLabelUseCase,
    createWishLabelFormSchema,
} from '@cocooning/couple-client-business-logic/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { WishLabelItem } from '../view-models/wish-label.view-model';
import { invalidInput } from './wish-commands.service';

export type CreateWishLabelContext = {
    readonly t: Translator;
    readonly createWishLabel: CreateWishLabelUseCase;
};

// R6: a new label from the wish sheet comes back, so that the sheet picks it at once.
export async function createWishLabel(
    input: unknown,
    context: CreateWishLabelContext,
): Promise<Result<WishLabelItem, ApiError>> {
    const form = createWishLabelFormSchema(context.t).safeParse(input);
    if (!form.success) return fail(invalidInput('Invalid wish label form'));
    const label = await context.createWishLabel.execute(form.data);
    if (!label.success) return label;
    const { wishLabelId, name, color } = label.value;
    return ok({ wishLabelId, name, color });
}
