import {
    ApiErrorCodeEnum,
    type ApiRefusal,
} from '@cocooning/couple-client-business-logic/shared';
import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { act, renderHook } from '@testing-library/react';
import { FakeUrgentAlertCommandGateway } from '../gateways/fake/fake-urgent-alert-command.gateway';
import { useUrgentAlert } from './use-urgent-alert';

const TOO_SOON: ApiRefusal = {
    code: ApiErrorCodeEnum.UNKNOWN,
    message: 'Too soon',
    backendCode: MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON,
    context: { secondsLeft: 3 },
};

const NOT_PAIRED: ApiRefusal = {
    code: ApiErrorCodeEnum.NOT_FOUND,
    message: 'Not paired',
    backendCode: MessagingExceptionCodeEnum.MESSAGING_COUPLE_NOT_PAIRED,
    context: null,
};

function renderButton(gateway: FakeUrgentAlertCommandGateway) {
    const sent: number[] = [];
    const failures: string[] = [];
    const { result } = renderHook(() =>
        useUrgentAlert({
            gateway,
            onSent: (deliveredCount) => sent.push(deliveredCount),
            onFailed: (refusal) => failures.push(refusal.code),
        }),
    );
    const send = () => act(() => result.current.send());
    const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));
    return { result, sent, failures, send, wait };
}

describe('Feature: R19, R20, a partner touches Urgence', () => {
    let gateway: FakeUrgentAlertCommandGateway;

    beforeEach(() => {
        jest.useFakeTimers();
        gateway = new FakeUrgentAlertCommandGateway();
    });
    afterEach(() => jest.useRealTimers());

    it('is ready for one touch', () => {
        const { result } = renderButton(gateway);

        expect(result.current.button).toEqual({ step: 'READY' });
    });

    it('is sending while the API answers', async () => {
        gateway.givenHeldAnswer();
        const { result } = renderButton(gateway);

        let sending: Promise<void> = Promise.resolve();
        act(() => {
            sending = result.current.send();
        });
        expect(result.current.button).toEqual({ step: 'SENDING' });
        await act(async () => {
            gateway.release();
            await sending;
        });
    });

    it('says the phones reached, then counts ten seconds down', async () => {
        const { result, sent, send, wait } = renderButton(gateway);

        await send();
        expect(sent).toEqual([2]);
        expect(result.current.button).toEqual({
            step: 'WAITING',
            secondsLeft: 10,
        });
        wait(1000);
        expect(result.current.button).toEqual({
            step: 'WAITING',
            secondsLeft: 9,
        });
        for (let second = 0; second < 9; second += 1) wait(1000);
        expect(result.current.button).toEqual({ step: 'READY' });
    });

    it('ignores a touch during the countdown', async () => {
        const { send } = renderButton(gateway);

        await send();
        await send();

        expect(gateway.calls).toBe(1);
    });

    it('counts down the seconds the API gives, without an error', async () => {
        gateway.givenRefusal(TOO_SOON);
        const { result, failures, send } = renderButton(gateway);

        await send();

        expect(failures).toEqual([]);
        expect(result.current.button).toEqual({
            step: 'WAITING',
            secondsLeft: 3,
        });
    });

    it('tells any other refusal and stays ready', async () => {
        gateway.givenRefusal(NOT_PAIRED);
        const { result, failures, send } = renderButton(gateway);

        await send();

        expect(failures).toEqual(['NOT_FOUND']);
        expect(result.current.button).toEqual({ step: 'READY' });
    });
});
