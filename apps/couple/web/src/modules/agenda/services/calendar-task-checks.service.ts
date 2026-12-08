import 'server-only';
import type {
    CheckCalendarTaskUseCase,
    UncheckCalendarTaskUseCase,
} from '@cocooning/couple-client-business-logic/agenda';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    CalendarTaskCompletionParamsRequestSchema,
    CheckCalendarTaskRequestSchema,
} from '@cocooning/couple-contract/agenda';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';

const INVALID_OCCURRENCE: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Invalid calendar task occurrence',
    backendCode: null,
};

const parseOccurrence = (calendarTaskId: unknown, scheduledOn: unknown) =>
    CalendarTaskCompletionParamsRequestSchema.safeParse({
        calendarTaskId,
        scheduledOn,
    });

// core-frontend.md rule 14: the task id, the day it fell and the day it was done are validated again here (R17, R18).
export async function checkCalendarTask(
    calendarTaskIdInput: unknown,
    scheduledOnInput: unknown,
    doneOnInput: unknown,
    checkCalendarTask: CheckCalendarTaskUseCase,
): Promise<Result<null, ApiError>> {
    const occurrence = parseOccurrence(calendarTaskIdInput, scheduledOnInput);
    const done = CheckCalendarTaskRequestSchema.safeParse({
        doneOn: doneOnInput,
    });
    if (!occurrence.success || !done.success) return fail(INVALID_OCCURRENCE);
    const checked = await checkCalendarTask.execute({
        ...occurrence.data,
        doneOn: done.data.doneOn,
    });
    return checked.success ? ok(null) : checked;
}

export async function uncheckCalendarTask(
    calendarTaskIdInput: unknown,
    scheduledOnInput: unknown,
    uncheckCalendarTask: UncheckCalendarTaskUseCase,
): Promise<Result<null, ApiError>> {
    const occurrence = parseOccurrence(calendarTaskIdInput, scheduledOnInput);
    if (!occurrence.success) return fail(INVALID_OCCURRENCE);
    return uncheckCalendarTask.execute(
        occurrence.data.calendarTaskId,
        occurrence.data.scheduledOn,
    );
}
