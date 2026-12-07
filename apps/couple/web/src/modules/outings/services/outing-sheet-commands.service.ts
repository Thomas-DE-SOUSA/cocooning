import 'server-only';
import {
    type CreateOutingUseCase,
    createOutingFormSchema,
    type EditOutingUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import type {
    ApiError,
    Translator,
} from '@cocooning/couple-client-business-logic/shared';
import { OutingLabelKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { z } from 'zod';
import type { CreatedOuting } from '../view-models/outing-sheet.view-model';
import { actOnOuting, invalidInput } from './outing-commands.service';

const LabelKindSchema = z.enum(Object.values(OutingLabelKindEnum));

export type CreateOutingContext = {
    readonly t: Translator;
    readonly createOuting: CreateOutingUseCase;
};

export type EditOutingContext = {
    readonly t: Translator;
    readonly editOuting: EditOutingUseCase;
};

const parseSheet = (t: Translator, input: unknown, labelKind: unknown) => {
    const form = createOutingFormSchema(t).safeParse(input);
    const kind = LabelKindSchema.safeParse(labelKind);
    return form.success && kind.success
        ? { form: form.data, kind: kind.data }
        : null;
};

// core-frontend.md rule 14: the form is validated again by the schema of the sheet (R1, R3 to R5); the API checks the
// label and its kind again.
export async function createOuting(
    input: unknown,
    labelKind: unknown,
    context: CreateOutingContext,
): Promise<Result<CreatedOuting, ApiError>> {
    const sheet = parseSheet(context.t, input, labelKind);
    if (sheet === null) return fail(invalidInput('Invalid outing form'));
    const outing = await context.createOuting.execute(sheet.form, sheet.kind);
    return outing.success ? ok({ outingId: outing.value.outingId }) : outing;
}

// R1: either partner sends every detail again; the visibility changes by its own routes (R2).
export async function editOuting(
    outingIdInput: unknown,
    input: unknown,
    labelKind: unknown,
    context: EditOutingContext,
): Promise<Result<null, ApiError>> {
    const sheet = parseSheet(context.t, input, labelKind);
    if (sheet === null) return fail(invalidInput('Invalid outing form'));
    return actOnOuting(outingIdInput, (outingId) =>
        context.editOuting.execute(outingId, sheet.form, sheet.kind),
    );
}
