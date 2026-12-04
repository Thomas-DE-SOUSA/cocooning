import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';

type CommandResult = Promise<Result<null, ApiError>>;

// The commands on one of my gift ideas (R15, R16); the page is read again after each.
export abstract class GiftIdeaCommandGateway {
    abstract plan(giftIdeaId: string): CommandResult;
    abstract unplan(giftIdeaId: string): CommandResult;
    abstract markPurchased(
        giftIdeaId: string,
        purchased: boolean,
    ): CommandResult;
    abstract delete(giftIdeaId: string): CommandResult;
}
