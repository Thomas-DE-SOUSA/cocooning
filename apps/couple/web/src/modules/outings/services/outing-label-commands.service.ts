import 'server-only';
import {
    type CreateOutingLabelUseCase,
    createOutingLabelFormSchema,
    type DeleteOutingLabelUseCase,
    type EditOutingLabelUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import type {
    ApiError,
    Translator,
} from '@cocooning/couple-client-business-logic/shared';
import {
    OutingLabelParamsRequestSchema,
    type OutingLabelResponse,
} from '@cocooning/couple-contract/outings';
import { fail, type Result } from '@cocooning/shared-kernel/utils';
import { invalidInput } from './outing-commands.service';

const labelIdOf = (input: unknown): string | null => {
    const params = OutingLabelParamsRequestSchema.safeParse({
        outingLabelId: input,
    });
    return params.success ? params.data.outingLabelId : null;
};

// R7: a new label from the date sheet comes back, so that the sheet picks it at once.
export function createOutingLabel(
    input: unknown,
    t: Translator,
    useCase: CreateOutingLabelUseCase,
): Promise<Result<OutingLabelResponse, ApiError>> {
    const form = createOutingLabelFormSchema(t).safeParse(input);
    if (!form.success) {
        return Promise.resolve(fail(invalidInput('Invalid label form')));
    }
    return useCase.execute(form.data);
}

// R7: renamed and recoloured together.
export function editOutingLabel(
    labelIdInput: unknown,
    input: unknown,
    t: Translator,
    useCase: EditOutingLabelUseCase,
): Promise<Result<OutingLabelResponse, ApiError>> {
    const outingLabelId = labelIdOf(labelIdInput);
    const form = createOutingLabelFormSchema(t).safeParse(input);
    if (outingLabelId === null || !form.success) {
        return Promise.resolve(fail(invalidInput('Invalid label form')));
    }
    return useCase.execute(outingLabelId, form.data);
}

// R8: refused for Restaurant and for a label a date I see still carries.
export function deleteOutingLabel(
    labelIdInput: unknown,
    useCase: DeleteOutingLabelUseCase,
): Promise<Result<null, ApiError>> {
    const outingLabelId = labelIdOf(labelIdInput);
    if (outingLabelId === null) {
        return Promise.resolve(fail(invalidInput('Invalid label id')));
    }
    return useCase.execute(outingLabelId);
}
