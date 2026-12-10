import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import {
    AN_URGENT_ALERT_RESPONSE,
    FakeUrgentAlertGateway,
} from '../../../testing/fake-urgent-alert.gateway';
import { SendUrgentAlertUseCase } from './send-urgent-alert.use-case';

const TOO_SOON = {
    code: ApiErrorCodeEnum.UNKNOWN,
    message: 'Urgent alert sent too soon',
    backendCode: MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON,
    context: { secondsLeft: 6 },
};

describe('Feature: the urgent alert from the PWA (R19, R20)', () => {
    let gateway: FakeUrgentAlertGateway;

    beforeEach(() => {
        gateway = new FakeUrgentAlertGateway();
    });

    it('sends it and says how many phones of the partner it reached', async () => {
        await expect(
            new SendUrgentAlertUseCase(gateway).execute(),
        ).resolves.toEqual(ok(AN_URGENT_ALERT_RESPONSE));
        gateway.givenDeliveredCount(0);
        await expect(
            new SendUrgentAlertUseCase(gateway).execute(),
        ).resolves.toEqual(ok({ deliveredCount: 0 }));
        expect(gateway.calls).toBe(2);
    });

    it('returns the refusal of the API with its seconds left', async () => {
        gateway.givenRefusal(TOO_SOON);
        await expect(
            new SendUrgentAlertUseCase(gateway).execute(),
        ).resolves.toEqual(fail(TOO_SOON));
    });
});
