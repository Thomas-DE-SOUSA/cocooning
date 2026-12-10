import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { act, renderHook } from '@testing-library/react';
import { FakeNotificationPreferenceCommandGateway } from '../gateways/fake/fake-notification-preference-command.gateway';
import type { NotificationPreferenceRow } from '../view-models/notification-preferences.view-model';
import { useNotificationPreferences } from './use-notification-preferences';

const ROWS: readonly NotificationPreferenceRow[] = [
    { category: 'MESSAGES', emoji: '💬', enabled: true },
    { category: 'GROCERIES', emoji: '🛒', enabled: false },
];

const UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Unreachable',
    backendCode: null,
};

function renderSwitches(gateway: FakeNotificationPreferenceCommandGateway) {
    const failures: string[] = [];
    const { result } = renderHook(() =>
        useNotificationPreferences({
            rows: ROWS,
            gateway,
            onFailed: (error) => failures.push(error.code),
        }),
    );
    const enabledOf = (category: string) =>
        result.current.switches.find((row) => row.category === category)
            ?.enabled;
    return { result, failures, enabledOf };
}

describe('Feature: R18, a partner switches a category of notification', () => {
    let gateway: FakeNotificationPreferenceCommandGateway;

    beforeEach(() => {
        gateway = new FakeNotificationPreferenceCommandGateway();
    });

    it('shows the six rows as read by the page', () => {
        const { result } = renderSwitches(gateway);

        expect(result.current.switches).toEqual([
            { ...ROWS[0], isPending: false },
            { ...ROWS[1], isPending: false },
        ]);
    });

    it('flips the switch at once, then keeps it once the API agrees', async () => {
        gateway.givenHeldAnswer();
        const { result, failures, enabledOf } = renderSwitches(gateway);

        let toggling: Promise<void> = Promise.resolve();
        act(() => {
            toggling = result.current.toggle('MESSAGES', false);
        });
        expect(enabledOf('MESSAGES')).toBe(false);
        expect(result.current.switches[0]?.isPending).toBe(true);

        await act(async () => {
            gateway.release();
            await toggling;
        });

        expect(enabledOf('MESSAGES')).toBe(false);
        expect(result.current.switches[0]?.isPending).toBe(false);
        expect(gateway.calls).toEqual(['MESSAGES:false']);
        expect(failures).toEqual([]);
    });

    it('ignores a second tap while the first is answered', async () => {
        gateway.givenHeldAnswer();
        const { result } = renderSwitches(gateway);

        let toggling: Promise<void> = Promise.resolve();
        act(() => {
            toggling = result.current.toggle('GROCERIES', true);
        });
        await act(() => result.current.toggle('GROCERIES', false));
        await act(async () => {
            gateway.release();
            await toggling;
        });

        expect(gateway.calls).toEqual(['GROCERIES:true']);
    });

    it('puts the switch back and says why when the API refuses', async () => {
        gateway.givenRefusal(UNREACHABLE);
        const { result, failures, enabledOf } = renderSwitches(gateway);

        await act(() => result.current.toggle('GROCERIES', true));

        expect(enabledOf('GROCERIES')).toBe(false);
        expect(failures).toEqual(['NETWORK_ERROR']);
    });
});
