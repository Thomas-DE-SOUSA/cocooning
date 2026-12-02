import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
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

// One command at a time: every button waits while isBusy, only the pending one spins.
export function useWishCommands({ gateway, onDone, onFailed }: Options) {
    const [isPending, startTransition] = useTransition();
    const [lastCommand, setLastCommand] = useState<WishCommand | null>(null);
    const run = useCallback(
        (
            command: WishCommand,
            send: () => ReturnType<WishCommandGateway['claim']>,
        ) => {
            setLastCommand(command);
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
    return {
        claim: (wishId: string) =>
            run(WishCommandEnum.CLAIM, () => gateway.claim(wishId)),
        unclaim: (wishId: string) =>
            run(WishCommandEnum.UNCLAIM, () => gateway.unclaim(wishId)),
        markPurchased: (wishId: string, purchased: boolean) =>
            run(
                purchased
                    ? WishCommandEnum.MARK_PURCHASED
                    : WishCommandEnum.UNMARK_PURCHASED,
                () => gateway.markPurchased(wishId, purchased),
            ),
        setAside: (wishId: string) =>
            run(WishCommandEnum.SET_ASIDE, () => gateway.setAside(wishId)),
        restore: (wishId: string) =>
            run(WishCommandEnum.RESTORE, () => gateway.restore(wishId)),
        deleteWish: (wishId: string) =>
            run(WishCommandEnum.DELETE, () => gateway.delete(wishId)),
        pending: isPending ? lastCommand : null,
        isBusy: isPending,
    };
}
