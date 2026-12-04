import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { ok } from '@cocooning/shared-kernel/utils';
import { ServerActionGiftIdeaCommandGateway } from './server-action-gift-idea-command.gateway';

const GIFT_IDEA_ID = '01936b2e-7c4a-7000-8000-0000000000c1';
const rejects = () => Promise.reject(new TypeError('Failed to fetch'));

const COMMANDS = ['plan', 'unplan', 'markPurchased', 'delete'] as const;

const send = (
    gateway: ServerActionGiftIdeaCommandGateway,
    command: (typeof COMMANDS)[number],
) =>
    command === 'markPurchased'
        ? gateway.markPurchased(GIFT_IDEA_ID, true)
        : gateway[command](GIFT_IDEA_ID);

describe('Feature: gift idea commands through the server actions', () => {
    it('gives each action the idea id', async () => {
        const sent: string[] = [];
        const record = (name: string) => (giftIdeaId: string) => {
            sent.push(`${name}:${giftIdeaId}`);
            return Promise.resolve(ok(null));
        };
        const gateway = new ServerActionGiftIdeaCommandGateway({
            plan: record('plan'),
            unplan: record('unplan'),
            markPurchased: (giftIdeaId, purchased) => {
                sent.push(`markPurchased:${giftIdeaId}:${purchased}`);
                return Promise.resolve(ok(null));
            },
            delete: record('delete'),
        });

        for (const command of COMMANDS) {
            expect((await send(gateway, command)).success).toBe(true);
        }
        expect(sent).toEqual([
            `plan:${GIFT_IDEA_ID}`,
            `unplan:${GIFT_IDEA_ID}`,
            `markPurchased:${GIFT_IDEA_ID}:true`,
            `delete:${GIFT_IDEA_ID}`,
        ]);
    });

    it.each(COMMANDS)(
        'gives a network error instead of rejecting for %s',
        async (command) => {
            const gateway = new ServerActionGiftIdeaCommandGateway({
                plan: rejects,
                unplan: rejects,
                markPurchased: rejects,
                delete: rejects,
            });

            const result = await send(gateway, command);

            expect(result.success ? null : result.error.code).toBe(
                ApiErrorCodeEnum.NETWORK_ERROR,
            );
        },
    );
});
