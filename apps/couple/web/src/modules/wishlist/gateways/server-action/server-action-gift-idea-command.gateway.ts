import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { GiftIdeaCommandGateway } from '../ports/gift-idea-command.gateway';

type CommandResult = Promise<Result<null, ApiError>>;
type GiftIdeaAction = (giftIdeaId: string) => CommandResult;

export type GiftIdeaCommandActions = {
    readonly plan: GiftIdeaAction;
    readonly unplan: GiftIdeaAction;
    readonly markPurchased: (
        giftIdeaId: string,
        purchased: boolean,
    ) => CommandResult;
    readonly delete: GiftIdeaAction;
};

const UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Wishlist server action unreachable',
    backendCode: null,
};

// Each action validates the idea id again (core-frontend.md rule 14).
export class ServerActionGiftIdeaCommandGateway extends GiftIdeaCommandGateway {
    constructor(private readonly actions: GiftIdeaCommandActions) {
        super();
    }

    override plan(giftIdeaId: string): CommandResult {
        return runServerAction(
            () => this.actions.plan(giftIdeaId),
            UNREACHABLE,
        );
    }

    override unplan(giftIdeaId: string): CommandResult {
        return runServerAction(
            () => this.actions.unplan(giftIdeaId),
            UNREACHABLE,
        );
    }

    override markPurchased(
        giftIdeaId: string,
        purchased: boolean,
    ): CommandResult {
        return runServerAction(
            () => this.actions.markPurchased(giftIdeaId, purchased),
            UNREACHABLE,
        );
    }

    override delete(giftIdeaId: string): CommandResult {
        return runServerAction(
            () => this.actions.delete(giftIdeaId),
            UNREACHABLE,
        );
    }
}
