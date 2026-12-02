import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { ok } from '@cocooning/shared-kernel/utils';
import { ServerActionWishCommandGateway } from './server-action-wish-command.gateway';

const WISH_ID = '01936b2e-7c4a-7000-8000-0000000000d1';
const rejects = () => Promise.reject(new TypeError('Failed to fetch'));

const COMMANDS = [
    'claim',
    'unclaim',
    'markPurchased',
    'setAside',
    'restore',
    'delete',
] as const;

const send = (
    gateway: ServerActionWishCommandGateway,
    command: (typeof COMMANDS)[number],
) =>
    command === 'markPurchased'
        ? gateway.markPurchased(WISH_ID, true)
        : gateway[command](WISH_ID);

describe('Feature: wish commands through the server actions', () => {
    it('gives each action the wish id', async () => {
        const sent: string[] = [];
        const record = (name: string) => (wishId: string) => {
            sent.push(`${name}:${wishId}`);
            return Promise.resolve(ok(null));
        };
        const gateway = new ServerActionWishCommandGateway({
            claim: record('claim'),
            unclaim: record('unclaim'),
            markPurchased: (wishId, purchased) => {
                sent.push(`markPurchased:${wishId}:${purchased}`);
                return Promise.resolve(ok(null));
            },
            setAside: record('setAside'),
            restore: record('restore'),
            delete: record('delete'),
        });

        for (const command of COMMANDS) {
            expect((await send(gateway, command)).success).toBe(true);
        }
        expect(sent).toEqual([
            `claim:${WISH_ID}`,
            `unclaim:${WISH_ID}`,
            `markPurchased:${WISH_ID}:true`,
            `setAside:${WISH_ID}`,
            `restore:${WISH_ID}`,
            `delete:${WISH_ID}`,
        ]);
    });

    it.each(COMMANDS)(
        'gives a network error instead of rejecting for %s',
        async (command) => {
            const gateway = new ServerActionWishCommandGateway({
                claim: rejects,
                unclaim: rejects,
                markPurchased: rejects,
                setAside: rejects,
                restore: rejects,
                delete: rejects,
            });

            const result = await send(gateway, command);

            expect(result.success ? null : result.error.code).toBe(
                ApiErrorCodeEnum.NETWORK_ERROR,
            );
        },
    );
});
