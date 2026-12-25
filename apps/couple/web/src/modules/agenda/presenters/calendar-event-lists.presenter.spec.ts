import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { anEvent } from './__tests__/calendar-events';
import { mergeCalendarEventLists } from './calendar-event-lists.presenter';

const A_REFUSAL: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Refused',
    backendCode: null,
};

describe('Feature: the readings of the agenda as one list (decision 0084)', () => {
    it('keeps once an event that touches two grids', () => {
        const ski = anEvent({ startsOn: '2027-01-01', endsOn: '2027-01-05' });
        const brunch = anEvent({ startsOn: '2026-12-26' });

        const merged = mergeCalendarEventLists([
            ok({ items: [brunch, ski] }),
            ok({ items: [ski] }),
        ]);

        expect(merged).toEqual(ok({ items: [brunch, ski] }));
    });

    it('gives the first refusal when one reading fails', () => {
        expect(
            mergeCalendarEventLists([
                ok({ items: [anEvent({})] }),
                fail(A_REFUSAL),
            ]),
        ).toEqual(fail(A_REFUSAL));
    });
});
