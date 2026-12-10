import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import type { ApiRefusal } from '../../../shared/api-refusal';
import { urgentAlertSecondsLeftOf } from './urgent-alert-refusal';

const aRefusal = (
    backendCode: string | null,
    context: ApiRefusal['context'],
): ApiRefusal => ({
    code: ApiErrorCodeEnum.UNKNOWN,
    message: 'Refused',
    backendCode,
    context,
});

const { URGENT_ALERT_TOO_SOON, MESSAGING_COUPLE_NOT_PAIRED } =
    MessagingExceptionCodeEnum;

describe('Feature: the seconds left before the next urgent alert (R20)', () => {
    it('reads them from a refusal sent too soon', () => {
        expect(
            urgentAlertSecondsLeftOf(
                aRefusal(URGENT_ALERT_TOO_SOON, { secondsLeft: 7 }),
            ),
        ).toBe(7);
    });

    it.each([
        ['another refusal', aRefusal(MESSAGING_COUPLE_NOT_PAIRED, null)],
        ['a refusal without context', aRefusal(URGENT_ALERT_TOO_SOON, null)],
        [
            'a context that is not a number',
            aRefusal(URGENT_ALERT_TOO_SOON, { secondsLeft: 'seven' }),
        ],
    ])('has none for %s', (_case, refusal) => {
        expect(urgentAlertSecondsLeftOf(refusal)).toBeNull();
    });
});
