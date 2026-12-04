import 'server-only';
import type {
    ApiError,
    Translator,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type CreateGiftIdeaUseCase,
    createGiftIdeaFormSchema,
    type EditGiftIdeaUseCase,
} from '@cocooning/couple-client-business-logic/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { CreatedGiftIdea } from '../view-models/wish-sheet.view-model';
import { actOnGiftIdea } from './gift-idea-commands.service';
import { invalidInput } from './wish-commands.service';

export type CreateGiftIdeaContext = {
    readonly t: Translator;
    readonly createGiftIdea: CreateGiftIdeaUseCase;
};

export type EditGiftIdeaContext = {
    readonly t: Translator;
    readonly editGiftIdea: EditGiftIdeaUseCase;
};

// core-frontend.md rule 14: the form is validated again by the schema of an idea, which drops any label (R14).
export async function createGiftIdea(
    input: unknown,
    context: CreateGiftIdeaContext,
): Promise<Result<CreatedGiftIdea, ApiError>> {
    const form = createGiftIdeaFormSchema(context.t).safeParse(input);
    if (!form.success) return fail(invalidInput('Invalid gift idea form'));
    const idea = await context.createGiftIdea.execute(form.data);
    return idea.success ? ok({ giftIdeaId: idea.value.giftIdeaId }) : idea;
}

// R16: the author sends every detail again.
export async function editGiftIdea(
    giftIdeaIdInput: unknown,
    input: unknown,
    context: EditGiftIdeaContext,
): Promise<Result<null, ApiError>> {
    const form = createGiftIdeaFormSchema(context.t).safeParse(input);
    if (!form.success) return fail(invalidInput('Invalid gift idea form'));
    return actOnGiftIdea(giftIdeaIdInput, (giftIdeaId) =>
        context.editGiftIdea.execute(giftIdeaId, form.data),
    );
}
