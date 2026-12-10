import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ServerActionNotificationPreferenceCommandGateway } from './server-action-notification-preference-command.gateway';

describe('Feature: R18, a category switched through the server action', () => {
    it('gives the action the category and the switch', async () => {
        const sent: string[] = [];
        const gateway = new ServerActionNotificationPreferenceCommandGateway(
            (category, enabled) => {
                sent.push(`${category}:${enabled}`);
                return Promise.resolve(ok(null));
            },
        );

        expect(await gateway.set('WISHLIST', false)).toEqual(ok(null));
        expect(sent).toEqual(['WISHLIST:false']);
    });

    it('gives a network error instead of rejecting', async () => {
        const gateway = new ServerActionNotificationPreferenceCommandGateway(
            () => Promise.reject(new TypeError('Failed to fetch')),
        );

        expect(await gateway.set('AGENDA', true)).toEqual(
            fail({
                code: 'NETWORK_ERROR',
                message: 'Notification preference server action unreachable',
                backendCode: null,
            }),
        );
    });
});
