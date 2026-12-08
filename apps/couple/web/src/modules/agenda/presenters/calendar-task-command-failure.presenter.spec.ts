import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { resolveCalendarTaskCommandFailureFollowUp } from './calendar-task-command-failure.presenter';

const aRefusal = (
    code: ApiError['code'],
    backendCode: string | null,
): ApiError => ({ code, message: 'Refused', backendCode });

describe('Feature: what follows a refused task command', () => {
    it('goes back to sign-in on a refused session', () => {
        expect(
            resolveCalendarTaskCommandFailureFollowUp(
                aRefusal(ApiErrorCodeEnum.UNAUTHORIZED, null),
            ),
        ).toBe('SIGN_IN');
    });

    it.each([
        [ApiErrorCodeEnum.NOT_FOUND, 'CALENDAR_TASK_NOT_FOUND'],
        [ApiErrorCodeEnum.CONFLICT, 'CALENDAR_TASK_VERSION_CONFLICT'],
        [ApiErrorCodeEnum.VALIDATION_ERROR, 'CALENDAR_TASK_OCCURRENCE_INVALID'],
        [ApiErrorCodeEnum.VALIDATION_ERROR, 'CALENDAR_TASK_OCCURRENCE_PASSED'],
    ] as const)(
        'R18, reads the agenda again on %s %s: the other phone got there first',
        (code, backendCode) => {
            expect(
                resolveCalendarTaskCommandFailureFollowUp(
                    aRefusal(code, backendCode),
                ),
            ).toBe('REFRESH');
        },
    );

    it('only says a refused form', () => {
        expect(
            resolveCalendarTaskCommandFailureFollowUp(
                aRefusal(
                    ApiErrorCodeEnum.VALIDATION_ERROR,
                    'CALENDAR_TASK_TITLE_INVALID',
                ),
            ),
        ).toBe('NONE');
    });
});
