import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishCommandGateway } from '../gateways/ports/wish-command.gateway';
import {
    type WishCommand,
    WishCommandEnum,
} from '../view-models/wish-command.view-model';
import { useCommandRunner } from './use-command-runner';

type Options = {
    readonly gateway: WishCommandGateway;
    readonly onDone: (command: WishCommand) => void;
    readonly onFailed: (command: WishCommand, error: ApiError) => void;
};

// R5, R7 to R12: the commands on one wish, one at a time.
export function useWishCommands({ gateway, onDone, onFailed }: Options) {
    const { run, pending, pendingId, isBusy } = useCommandRunner<WishCommand>({
        onDone,
        onFailed,
    });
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
        pending,
        pendingWishId: pendingId,
        isBusy,
    };
}
