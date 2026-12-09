import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { ok } from '@cocooning/shared-kernel/utils';
import { parseGroceryLiveEvent } from './parse-grocery-live-event';

describe('Feature: reading one message of the live stream (R10)', () => {
    it.each([
        [{ type: 'CHANGED', productId: 'p1', actorId: 'a1' }],
        [{ type: 'PRESENCE', partnerPresent: true }],
    ])('reads %p', (event) => {
        expect(parseGroceryLiveEvent(JSON.stringify(event))).toEqual(ok(event));
    });

    it.each([
        ['text that is not JSON', 'ping'],
        [
            'an event outside its contract',
            JSON.stringify({ type: 'NAME', name: 'Lait' }),
        ],
    ])('refuses %s', (_label, data) => {
        const result = parseGroceryLiveEvent(data);
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.INVALID_RESPONSE,
        );
    });
});
