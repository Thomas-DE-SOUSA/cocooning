import 'server-only';
import {
    type MarkOutingDoneUseCase,
    createOutingMemoryFormSchema,
} from '@cocooning/couple-client-business-logic/outings';
import {
    type ApiError,
    ApiErrorCodeEnum,
    type Translator,
} from '@cocooning/couple-client-business-logic/shared';
import {
    MarkOutingDoneRequestSchema,
    OutingParamsRequestSchema,
} from '@cocooning/couple-contract/outings';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { z } from 'zod';

export type OutingUseCaseCall = (
    outingId: string,
) => Promise<Result<unknown, ApiError>>;

export const invalidInput = (message: string): ApiError => ({
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message,
    backendCode: null,
});

const KnownMemoryIdsSchema = z.array(z.uuid());

// core-frontend.md rule 14: a server action is a public endpoint, the date id is validated again here.
export async function actOnOuting(
    outingIdInput: unknown,
    call: OutingUseCaseCall,
): Promise<Result<null, ApiError>> {
    const params = OutingParamsRequestSchema.safeParse({
        outingId: outingIdInput,
    });
    if (!params.success) return fail(invalidInput('Invalid outing id'));
    const result = await call(params.data.outingId);
    return result.success ? ok(null) : result;
}

export type MarkOutingDoneContext = {
    readonly t: Translator;
    readonly markOutingDone: MarkOutingDoneUseCase;
};

// R12, R13: « On l'a fait » with its day, its word and who sees it; the memory it added comes back for its photo.
export async function markOutingDone(
    outingIdInput: unknown,
    input: unknown,
    visibilityInput: unknown,
    knownMemoryIdsInput: unknown,
    context: MarkOutingDoneContext,
): Promise<Result<string | null, ApiError>> {
    const params = OutingParamsRequestSchema.safeParse({
        outingId: outingIdInput,
    });
    const form = createOutingMemoryFormSchema(context.t).safeParse(input);
    const visibility =
        MarkOutingDoneRequestSchema.shape.visibility.safeParse(visibilityInput);
    const known = KnownMemoryIdsSchema.safeParse(knownMemoryIdsInput);
    if (
        !params.success ||
        !form.success ||
        !visibility.success ||
        !known.success
    ) {
        return fail(invalidInput('Invalid memory form'));
    }
    const done = await context.markOutingDone.execute(
        params.data.outingId,
        form.data,
        visibility.data,
    );
    if (!done.success) return done;
    const added = done.value.memories.find(
        ({ outingMemoryId }) => !known.data.includes(outingMemoryId),
    );
    return ok(added?.outingMemoryId ?? null);
}
