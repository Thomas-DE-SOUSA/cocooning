import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { useCallback, useState, useTransition } from 'react';
import type { WishCommandGateway } from '../gateways/ports/wish-command.gateway';
import {
    type WishCommand,
    WishCommandEnum,
} from '../view-models/wish-command.view-model';

type Options = {
    readonly gateway: WishCommandGateway;
    readonly onDone: (command: WishCommand) => void;
    readonly onFailed: (command: WishCommand, error: ApiError) => void;
};

type Running = { readonly command: WishCommand; readonly wishId: string };

type Send = () => Promise<Result<null, ApiError>>;

// One command at a time: every button waits while isBusy, only the pending one spins (on its wish in « À offrir »).
export function useWishCommands({ gateway, onDone, onFailed }: Options) {
    const [isPending, startTransition] = useTransition();
    const [last, setLast] = useState<Running | null>(null);
    const run = useCallback(
        (command: WishCommand, wishId: string, send: Send) => {
            setLast({ command, wishId });
            startTransition(async () => {
                const result = await send();
                if (result.success) {
                    onDone(command);
                    return;
                }
                onFailed(command, result.error);
            });
        },
        [onDone, onFailed],
    );
    const running = isPending ? last : null;
    return {
        claim: (wishId: string) =>
            run(WishCommandEnum.CLAIM, wishId, () => gateway.claim(wishId)),
        unclaim: (wishId: string) =>
            run(WishCommandEnum.UNCLAIM, wishId, () => gateway.unclaim(wishId)),
        markPurchased: (wishId: string, purchased: boolean) =>
            run(
                purchased
                    ? WishCommandEnum.MARK_PURCHASED
                    : WishCommandEnum.UNMARK_PURCHASED,
                wishId,
                () => gateway.markPurchased(wishId, purchased),
            ),
        setAside: (wishId: string) =>
            run(WishCommandEnum.SET_ASIDE, wishId, () =>
                gateway.setAside(wishId),
            ),
        restore: (wishId: string) =>
            run(WishCommandEnum.RESTORE, wishId, () => gateway.restore(wishId)),
        deleteWish: (wishId: string) =>
            run(WishCommandEnum.DELETE, wishId, () => gateway.delete(wishId)),
        pending: running?.command ?? null,
        pendingWishId: running?.wishId ?? null,
        isBusy: isPending,
    };
}
