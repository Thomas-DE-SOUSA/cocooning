import 'server-only';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import {
    GiftIdeaParamsRequestSchema,
    MarkGiftIdeaPurchasedRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { invalidInput } from './wish-commands.service';

type GiftIdeaUseCaseCall = (
    giftIdeaId: string,
) => Promise<Result<unknown, ApiError>>;

// core-frontend.md rule 14: a server action is a public endpoint, the idea id is validated again here.
export async function actOnGiftIdea(
    giftIdeaIdInput: unknown,
    call: GiftIdeaUseCaseCall,
): Promise<Result<null, ApiError>> {
    const params = GiftIdeaParamsRequestSchema.safeParse({
        giftIdeaId: giftIdeaIdInput,
    });
    if (!params.success) return fail(invalidInput('Invalid gift idea id'));
    const result = await call(params.data.giftIdeaId);
    return result.success ? ok(null) : result;
}

// R15: the « Acheté » box of a planned idea, a boolean and nothing else.
export async function markGiftIdeaPurchased(
    giftIdeaIdInput: unknown,
    purchasedInput: unknown,
    call: (
        giftIdeaId: string,
        purchased: boolean,
    ) => Promise<Result<unknown, ApiError>>,
): Promise<Result<null, ApiError>> {
    const body = MarkGiftIdeaPurchasedRequestSchema.safeParse({
        purchased: purchasedInput,
    });
    if (!body.success) return fail(invalidInput('Invalid purchased box'));
    return actOnGiftIdea(giftIdeaIdInput, (giftIdeaId) =>
        call(giftIdeaId, body.data.purchased),
    );
}
