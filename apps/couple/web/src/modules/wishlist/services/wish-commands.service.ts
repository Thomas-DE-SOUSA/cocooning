import 'server-only';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { WishParamsRequestSchema } from '@cocooning/couple-contract/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { z } from 'zod';

export type WishUseCaseCall = (
    wishId: string,
) => Promise<Result<unknown, ApiError>>;

export const invalidInput = (message: string): ApiError => ({
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message,
    backendCode: null,
});

const PurchasedSchema = z.boolean();

// core-frontend.md rule 14: a server action is a public endpoint, the wish id is validated again here.
export async function actOnWish(
    wishIdInput: unknown,
    call: WishUseCaseCall,
): Promise<Result<null, ApiError>> {
    const params = WishParamsRequestSchema.safeParse({ wishId: wishIdInput });
    if (!params.success) return fail(invalidInput('Invalid wish id'));
    const result = await call(params.data.wishId);
    return result.success ? ok(null) : result;
}

// R8: the « Acheté » box, a boolean and nothing else.
export async function markWishClaimPurchased(
    wishIdInput: unknown,
    purchasedInput: unknown,
    call: (
        wishId: string,
        purchased: boolean,
    ) => Promise<Result<unknown, ApiError>>,
): Promise<Result<null, ApiError>> {
    const purchased = PurchasedSchema.safeParse(purchasedInput);
    if (!purchased.success) return fail(invalidInput('Invalid purchased box'));
    return actOnWish(wishIdInput, (wishId) => call(wishId, purchased.data));
}
