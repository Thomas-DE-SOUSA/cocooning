import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { act, renderHook } from '@testing-library/react';
import { FakeWishCommandGateway } from '../gateways/fake/fake-wish-command.gateway';
import { useWishCommands } from './use-wish-commands';

const WISH_ID = '01936b2e-7c4a-7000-8000-0000000000d1';
const TAKEN: ApiError = {
    code: ApiErrorCodeEnum.CONFLICT,
    message: 'Already claimed',
    backendCode: 'WISH_CLAIM_ALREADY_TAKEN',
};

function renderCommands(gateway: FakeWishCommandGateway) {
    const events: string[] = [];
    const { result } = renderHook(() =>
        useWishCommands({
            gateway,
            onDone: (command) => events.push(`${command}:done`),
            onFailed: (command, error) =>
                events.push(`${command}:${error.backendCode}`),
        }),
    );
    return { result, events };
}

describe('Feature: the commands on a wish', () => {
    it('R7, claims then unclaims a wish of the other', async () => {
        const gateway = new FakeWishCommandGateway();
        const { result, events } = renderCommands(gateway);

        await act(async () => result.current.claim(WISH_ID));
        await act(async () => result.current.unclaim(WISH_ID));

        expect(gateway.calls).toEqual([
            `claim:${WISH_ID}`,
            `unclaim:${WISH_ID}`,
        ]);
        expect(events).toEqual(['CLAIM:done', 'UNCLAIM:done']);
        expect(result.current.pending).toBeNull();
    });

    it('R8, ticks then clears « Acheté »', async () => {
        const gateway = new FakeWishCommandGateway();
        const { result, events } = renderCommands(gateway);

        await act(async () => result.current.markPurchased(WISH_ID, true));
        await act(async () => result.current.markPurchased(WISH_ID, false));

        expect(gateway.calls).toEqual([
            `markPurchased:${WISH_ID}:true`,
            `markPurchased:${WISH_ID}:false`,
        ]);
        expect(events).toEqual([
            'MARK_PURCHASED:done',
            'UNMARK_PURCHASED:done',
        ]);
    });

    it('R9, R11, R12, sets aside, restores and deletes my wish', async () => {
        const gateway = new FakeWishCommandGateway();
        const { result } = renderCommands(gateway);

        await act(async () => result.current.setAside(WISH_ID));
        await act(async () => result.current.restore(WISH_ID));
        await act(async () => result.current.deleteWish(WISH_ID));

        expect(gateway.calls).toEqual([
            `setAside:${WISH_ID}`,
            `restore:${WISH_ID}`,
            `delete:${WISH_ID}`,
        ]);
    });

    it('reports a wish already claimed by nobody else than the server knows', async () => {
        const gateway = new FakeWishCommandGateway();
        gateway.givenRefusal('claim', TAKEN);
        const { result, events } = renderCommands(gateway);

        await act(async () => result.current.claim(WISH_ID));

        expect(events).toEqual(['CLAIM:WISH_CLAIM_ALREADY_TAKEN']);
    });
});
