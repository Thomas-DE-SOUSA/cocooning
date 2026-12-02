import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';

type CommandResult = Promise<Result<null, ApiError>>;

// The commands on one wish (R5, R7 to R12); the page is read again after each.
export abstract class WishCommandGateway {
    abstract claim(wishId: string): CommandResult;
    abstract unclaim(wishId: string): CommandResult;
    abstract markPurchased(wishId: string, purchased: boolean): CommandResult;
    abstract setAside(wishId: string): CommandResult;
    abstract restore(wishId: string): CommandResult;
    abstract delete(wishId: string): CommandResult;
}
