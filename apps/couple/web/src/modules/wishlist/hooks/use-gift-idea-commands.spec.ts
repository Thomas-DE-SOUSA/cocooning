import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { act, renderHook } from '@testing-library/react';
import { FakeGiftIdeaCommandGateway } from '../gateways/fake/fake-gift-idea-command.gateway';
import { useGiftIdeaCommands } from './use-gift-idea-commands';

const GIFT_IDEA_ID = '01936b2e-7c4a-7000-8000-0000000000c1';
const NOT_PLANNED: ApiError = {
    code: ApiErrorCodeEnum.CONFLICT,
    message: 'Not planned',
    backendCode: 'GIFT_IDEA_STATUS_INVALID',
};

function renderCommands(gateway: FakeGiftIdeaCommandGateway) {
    const events: string[] = [];
    const { result } = renderHook(() =>
        useGiftIdeaCommands({
            gateway,
            onDone: (command) => events.push(`${command}:done`),
            onFailed: (command, error) =>
                events.push(`${command}:${error.backendCode}`),
        }),
    );
    return { result, events };
}

describe('Feature: the commands on my gift idea', () => {
    it('R15: plans then unplans an idea', async () => {
        const gateway = new FakeGiftIdeaCommandGateway();
        const { result, events } = renderCommands(gateway);

        await act(async () => result.current.plan(GIFT_IDEA_ID));
        await act(async () => result.current.unplan(GIFT_IDEA_ID));

        expect(gateway.calls).toEqual([
            `plan:${GIFT_IDEA_ID}`,
            `unplan:${GIFT_IDEA_ID}`,
        ]);
        expect(events).toEqual(['PLAN:done', 'UNPLAN:done']);
        expect(result.current.pending).toBeNull();
    });

    it('R15: ticks then clears « Acheté »', async () => {
        const gateway = new FakeGiftIdeaCommandGateway();
        const { result, events } = renderCommands(gateway);

        await act(async () => result.current.markPurchased(GIFT_IDEA_ID, true));
        await act(async () =>
            result.current.markPurchased(GIFT_IDEA_ID, false),
        );

        expect(gateway.calls).toEqual([
            `markPurchased:${GIFT_IDEA_ID}:true`,
            `markPurchased:${GIFT_IDEA_ID}:false`,
        ]);
        expect(events).toEqual([
            'MARK_PURCHASED:done',
            'UNMARK_PURCHASED:done',
        ]);
    });

    it('R16: deletes my idea', async () => {
        const gateway = new FakeGiftIdeaCommandGateway();
        const { result, events } = renderCommands(gateway);

        await act(async () => result.current.deleteGiftIdea(GIFT_IDEA_ID));

        expect(gateway.calls).toEqual([`delete:${GIFT_IDEA_ID}`]);
        expect(events).toEqual(['DELETE:done']);
    });

    it('reports an idea that changed meanwhile', async () => {
        const gateway = new FakeGiftIdeaCommandGateway();
        gateway.givenRefusal('markPurchased', NOT_PLANNED);
        const { result, events } = renderCommands(gateway);

        await act(async () => result.current.markPurchased(GIFT_IDEA_ID, true));

        expect(events).toEqual(['MARK_PURCHASED:GIFT_IDEA_STATUS_INVALID']);
    });
});
