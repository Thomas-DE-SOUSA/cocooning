import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { WishCommandGateway } from '../ports/wish-command.gateway';

type Operation = Exclude<keyof WishCommandGateway, 'constructor'>;

// Every command succeeds unless a scenario gives its operation a refusal; each call is logged as « operation:wishId ».
export class FakeWishCommandGateway extends WishCommandGateway {
    private readonly refusals = new Map<Operation, ApiError>();
    private readonly recordedCalls: string[] = [];

    get calls(): readonly string[] {
        return [...this.recordedCalls];
    }

    givenRefusal(operation: Operation, error: ApiError): void {
        this.refusals.set(operation, error);
    }

    override claim(wishId: string) {
        return this.answer('claim', wishId);
    }

    override unclaim(wishId: string) {
        return this.answer('unclaim', wishId);
    }

    override markPurchased(wishId: string, purchased: boolean) {
        return this.answer('markPurchased', `${wishId}:${purchased}`);
    }

    override setAside(wishId: string) {
        return this.answer('setAside', wishId);
    }

    override restore(wishId: string) {
        return this.answer('restore', wishId);
    }

    override delete(wishId: string) {
        return this.answer('delete', wishId);
    }

    private answer(
        operation: Operation,
        subject: string,
    ): Promise<Result<null, ApiError>> {
        this.recordedCalls.push(`${operation}:${subject}`);
        const refusal = this.refusals.get(operation);
        return Promise.resolve(
            refusal === undefined ? ok(null) : fail(refusal),
        );
    }
}
