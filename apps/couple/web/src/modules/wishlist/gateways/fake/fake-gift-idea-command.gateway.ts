import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { GiftIdeaCommandGateway } from '../ports/gift-idea-command.gateway';

type Operation = Exclude<keyof GiftIdeaCommandGateway, 'constructor'>;

// Every command succeeds unless a scenario gives its operation a refusal; each call is logged as « operation:giftIdeaId ».
export class FakeGiftIdeaCommandGateway extends GiftIdeaCommandGateway {
    private readonly refusals = new Map<Operation, ApiError>();
    private readonly recordedCalls: string[] = [];

    get calls(): readonly string[] {
        return [...this.recordedCalls];
    }

    givenRefusal(operation: Operation, error: ApiError): void {
        this.refusals.set(operation, error);
    }

    override plan(giftIdeaId: string) {
        return this.answer('plan', giftIdeaId);
    }

    override unplan(giftIdeaId: string) {
        return this.answer('unplan', giftIdeaId);
    }

    override markPurchased(giftIdeaId: string, purchased: boolean) {
        return this.answer('markPurchased', `${giftIdeaId}:${purchased}`);
    }

    override delete(giftIdeaId: string) {
        return this.answer('delete', giftIdeaId);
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
