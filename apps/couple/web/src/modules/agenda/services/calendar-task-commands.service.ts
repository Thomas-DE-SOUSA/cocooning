import 'server-only';
import {
    type CreateCalendarTaskUseCase,
    createCalendarTaskFormSchema,
    type EditCalendarTaskUseCase,
} from '@cocooning/couple-client-business-logic/agenda';
import {
    type ApiError,
    ApiErrorCodeEnum,
    type Translator,
} from '@cocooning/couple-client-business-logic/shared';
import { CalendarTaskParamsRequestSchema } from '@cocooning/couple-contract/agenda';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { z } from 'zod';

export type CreateCalendarTaskContext = {
    readonly t: Translator;
    readonly createCalendarTask: CreateCalendarTaskUseCase;
};

export type EditCalendarTaskContext = {
    readonly t: Translator;
    readonly editCalendarTask: EditCalendarTaskUseCase;
};

export type CalendarTaskUseCaseCall = (
    calendarTaskId: string,
) => Promise<Result<unknown, ApiError>>;

const invalid = (message: string): ApiError => ({
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message,
    backendCode: null,
});

// core-frontend.md rule 14: a server action is a public endpoint, its input is validated again here (R15, R20).
export async function createCalendarTask(
    input: unknown,
    context: CreateCalendarTaskContext,
): Promise<Result<null, ApiError>> {
    const form = createCalendarTaskFormSchema(context.t).safeParse(input);
    if (!form.success) return fail(invalid('Invalid calendar task form'));
    const task = await context.createCalendarTask.execute(form.data);
    return task.success ? ok(null) : task;
}

export async function actOnCalendarTask(
    input: unknown,
    call: CalendarTaskUseCaseCall,
): Promise<Result<null, ApiError>> {
    const params = CalendarTaskParamsRequestSchema.safeParse({
        calendarTaskId: input,
    });
    if (!params.success) return fail(invalid('Invalid calendar task id'));
    const result = await call(params.data.calendarTaskId);
    return result.success ? ok(null) : result;
}

// R19: the whole form replaces the task; isOwner turns who does it, picked by the reader, into the author's audience.
export async function editCalendarTask(
    calendarTaskIdInput: unknown,
    input: unknown,
    isOwnerInput: unknown,
    context: EditCalendarTaskContext,
): Promise<Result<null, ApiError>> {
    const form = createCalendarTaskFormSchema(context.t).safeParse(input);
    if (!form.success) return fail(invalid('Invalid calendar task form'));
    const isOwner = z.boolean().safeParse(isOwnerInput);
    if (!isOwner.success) return fail(invalid('Invalid calendar task author'));
    return actOnCalendarTask(calendarTaskIdInput, (calendarTaskId) =>
        context.editCalendarTask.execute(
            calendarTaskId,
            form.data,
            isOwner.data,
        ),
    );
}
