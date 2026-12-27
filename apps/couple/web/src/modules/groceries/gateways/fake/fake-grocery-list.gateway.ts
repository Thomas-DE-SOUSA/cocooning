import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import { A_PARTNER_GROCERY_LIST } from '@cocooning/couple-client-business-logic/testing';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { GroceryListGateway } from '../ports/grocery-list.gateway';

type Answer = Result<null, GroceryRefusal>;

// Reads answer the list given (« Chez mon âme sœur » by default); a toggle waits for `answerToggle` when `holdToggles()` was
// called, to see the optimistic row before the API answers.
export class FakeGroceryListGateway extends GroceryListGateway {
    readonly calls: string[] = [];
    private list: GroceryListResponse = A_PARTNER_GROCERY_LIST;
    private refusal: GroceryRefusal | null = null;
    private held: Array<(answer: Answer) => void> | null = null;

    givenList(list: GroceryListResponse): void {
        this.list = list;
    }

    givenRefusal(refusal: GroceryRefusal): void {
        this.refusal = refusal;
    }

    holdToggles(): void {
        this.held = [];
    }

    answerToggle(answer: Answer = ok(null)): void {
        this.held?.shift()?.(answer);
    }

    override read(kind: GroceryListKind) {
        this.calls.push(`read ${kind}`);
        return Promise.resolve(ok({ ...this.list, kind }));
    }

    override markMissing(kind: GroceryListKind, productId: string) {
        return this.toggle(`mark ${kind} ${productId}`);
    }

    override unmarkMissing(kind: GroceryListKind, productId: string) {
        return this.toggle(`unmark ${kind} ${productId}`);
    }

    private toggle(call: string): Promise<Answer> {
        this.calls.push(call);
        if (this.held !== null) {
            const held = this.held;
            return new Promise((resolve) => held.push(resolve));
        }
        return Promise.resolve(
            this.refusal === null ? ok(null) : fail(this.refusal),
        );
    }
}
