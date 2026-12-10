import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ServerActionUrgentAlertCommandGateway } from './server-action-urgent-alert-command.gateway';

describe('Feature: R19, the urgent alert sent through the server action', () => {
    it('gives back the phones reached', async () => {
        const gateway = new ServerActionUrgentAlertCommandGateway(() =>
            Promise.resolve(ok({ deliveredCount: 2 })),
        );

        expect(await gateway.send()).toEqual(ok({ deliveredCount: 2 }));
    });

    it('gives a network error instead of rejecting', async () => {
        const gateway = new ServerActionUrgentAlertCommandGateway(() =>
            Promise.reject(new TypeError('Failed to fetch')),
        );

        expect(await gateway.send()).toEqual(
            fail({
                code: 'NETWORK_ERROR',
                message: 'Urgent alert server action unreachable',
                backendCode: null,
                context: null,
            }),
        );
    });
});
