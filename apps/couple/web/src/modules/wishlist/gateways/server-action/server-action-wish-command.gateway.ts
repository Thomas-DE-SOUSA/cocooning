import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { WishCommandGateway } from '../ports/wish-command.gateway';

type CommandResult = Promise<Result<null, ApiError>>;
type WishAction = (wishId: string) => CommandResult;

export type WishCommandActions = {
    readonly claim: WishAction;
    readonly unclaim: WishAction;
    readonly markPurchased: (
        wishId: string,
        purchased: boolean,
    ) => CommandResult;
    readonly setAside: WishAction;
    readonly restore: WishAction;
    readonly delete: WishAction;
};

const UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Wishlist server action unreachable',
    backendCode: null,
};

// Each action validates the wish id again (core-frontend.md rule 14).
export class ServerActionWishCommandGateway extends WishCommandGateway {
    constructor(private readonly actions: WishCommandActions) {
        super();
    }

    override claim(wishId: string): CommandResult {
        return runServerAction(() => this.actions.claim(wishId), UNREACHABLE);
    }

    override unclaim(wishId: string): CommandResult {
        return runServerAction(() => this.actions.unclaim(wishId), UNREACHABLE);
    }

    override markPurchased(wishId: string, purchased: boolean): CommandResult {
        return runServerAction(
            () => this.actions.markPurchased(wishId, purchased),
            UNREACHABLE,
        );
    }

    override setAside(wishId: string): CommandResult {
        return runServerAction(
            () => this.actions.setAside(wishId),
            UNREACHABLE,
        );
    }

    override restore(wishId: string): CommandResult {
        return runServerAction(() => this.actions.restore(wishId), UNREACHABLE);
    }

    override delete(wishId: string): CommandResult {
        return runServerAction(() => this.actions.delete(wishId), UNREACHABLE);
    }
}
