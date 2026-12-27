import {
    GroceryLiveEventTypeEnum,
    type GroceryLiveEvent,
} from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeGroceryListsGateway } from '../../../testing/fake-grocery-lists.gateway';
import { FakeGroceryLiveGateway } from '../../../testing/fake-grocery-live.gateway';
import {
    A_GROCERY_LIST_SUMMARY,
    A_PARTNER_GROCERY_LIST,
} from '../../../testing/groceries-fixtures';
import { GetGroceryListUseCase } from './get-grocery-list.use-case';
import { GetGroceryListSummaryUseCase } from './get-grocery-list-summary.use-case';
import { MarkGroceryProductMissingUseCase } from './mark-grocery-product-missing.use-case';
import { UnmarkGroceryProductMissingUseCase } from './unmark-grocery-product-missing.use-case';
import { WatchGroceryListUseCase } from './watch-grocery-list.use-case';

const { MINE, PARTNER } = GroceryListKindEnum;
const NOT_PAIRED = {
    code: ApiErrorCodeEnum.NOT_FOUND,
    message: 'Couple not paired',
    backendCode: 'GROCERY_COUPLE_NOT_PAIRED',
    context: null,
};

describe('Feature: the grocery lists from the PWA (R1 to R3)', () => {
    let gateway: FakeGroceryListsGateway;

    beforeEach(() => {
        gateway = new FakeGroceryListsGateway();
    });

    it('reads the two cards and one list', async () => {
        await expect(
            new GetGroceryListSummaryUseCase(gateway).execute(),
        ).resolves.toEqual(ok(A_GROCERY_LIST_SUMMARY));
        await expect(
            new GetGroceryListUseCase(gateway).execute(PARTNER),
        ).resolves.toEqual(ok(A_PARTNER_GROCERY_LIST));
        expect(gateway.calls).toEqual([
            { operation: 'summary' },
            { operation: 'get', kind: PARTNER },
        ]);
    });

    it('marks a product missing and struck through again (R2)', async () => {
        await expect(
            new MarkGroceryProductMissingUseCase(gateway).execute(MINE, 'p1'),
        ).resolves.toEqual(ok(null));
        await new UnmarkGroceryProductMissingUseCase(gateway).execute(
            MINE,
            'p1',
        );
        expect(gateway.calls).toEqual([
            { operation: 'markMissing', kind: MINE, productId: 'p1' },
            { operation: 'unmarkMissing', kind: MINE, productId: 'p1' },
        ]);
    });

    it('returns a refusal unchanged', async () => {
        gateway.givenRefusal(NOT_PAIRED);
        await expect(
            new GetGroceryListUseCase(gateway).execute(PARTNER),
        ).resolves.toEqual(fail(NOT_PAIRED));
    });
});

describe('Feature: listening to a list while it is open (R10)', () => {
    const CHANGE: GroceryLiveEvent = {
        type: GroceryLiveEventTypeEnum.CHANGED,
        productId: 'p1',
        actorId: 'partner',
    };

    it('hands the events and the reconnections of the watched list, until it stops', () => {
        const live = new FakeGroceryLiveGateway();
        const heard: string[] = [];
        const stop = new WatchGroceryListUseCase(live).execute(
            PARTNER,
            (event) => heard.push(event.type),
            () => heard.push('reconnect'),
        );
        live.emit(PARTNER, CHANGE);
        live.emit(MINE, CHANGE);
        live.cut(PARTNER);
        stop();
        live.emit(PARTNER, CHANGE);
        expect(heard).toEqual(['CHANGED', 'reconnect']);
        expect(live.watchedKinds).toEqual([]);
    });
});
