import {
    CreateStarterGroceryAislesUseCase,
    GetGroceryListUseCase,
} from '@cocooning/couple-client-business-logic/groceries';
import {
    A_PARTNER_GROCERY_LIST,
    FakeGroceryAislesGateway,
    FakeGroceryListsGateway,
} from '@cocooning/couple-client-business-logic/testing';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { ok } from '@cocooning/shared-kernel/utils';
import { readListWithStarter } from './grocery-starter.service';

const EMPTY: GroceryListResponse = {
    ...A_PARTNER_GROCERY_LIST,
    aisles: [],
    missingCount: 0,
};

// Reads answer the lists given in turn, then the last one.
class SequencedListsGateway extends FakeGroceryListsGateway {
    constructor(private readonly answers: GroceryListResponse[]) {
        super();
    }

    override get(kind: GroceryListKind) {
        this.calls.push({ operation: 'get', kind });
        const next =
            this.answers.length > 1 ? this.answers.shift() : this.answers[0];
        return Promise.resolve(ok({ ...(next ?? EMPTY), kind }));
    }
}

const readersOf = (
    lists: FakeGroceryListsGateway,
    aisles: FakeGroceryAislesGateway,
) => ({
    getGroceryList: new GetGroceryListUseCase(lists),
    createStarterGroceryAisles: new CreateStarterGroceryAislesUseCase(aisles),
});

describe('Feature: the starter aisles of a couple (R9)', () => {
    it('creates them for a couple without any aisle, then reads the list again', async () => {
        const lists = new SequencedListsGateway([
            EMPTY,
            A_PARTNER_GROCERY_LIST,
        ]);
        const aisles = new FakeGroceryAislesGateway();

        const reading = await readListWithStarter(
            readersOf(lists, aisles),
            'PARTNER',
        );

        expect(aisles.calls).toEqual([{ operation: 'createStarter' }]);
        expect(lists.calls).toHaveLength(2);
        expect(reading).toEqual(ok(A_PARTNER_GROCERY_LIST));
    });

    it('asks nothing more of a couple that has aisles', async () => {
        const lists = new SequencedListsGateway([A_PARTNER_GROCERY_LIST]);
        const aisles = new FakeGroceryAislesGateway();

        await readListWithStarter(readersOf(lists, aisles), 'MINE');

        expect(aisles.calls).toEqual([]);
        expect(lists.calls).toHaveLength(1);
    });
});
