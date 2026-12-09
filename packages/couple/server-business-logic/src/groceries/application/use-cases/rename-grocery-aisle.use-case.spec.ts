import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import type { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    LATER,
    NOW,
    PARTNER_A,
    PARTNER_B,
    metadataAt,
} from '../../__tests__/fixtures/groceries-test.data';

describe('Feature: rename an aisle (R8)', () => {
    let ctx: GroceriesTestContext;
    let aisle: GroceryAisle;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
        aisle = ctx.givenAisleOf(AS_A, 'Conserves', 3);
        ctx.dateTimeProvider.setNow(LATER);
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const rename = (name = ' Boîtes ', context = AS_B) =>
        ctx
            .renameGroceryAisleUseCase()
            .execute(context, { aisleId: aisle.id.getValue(), name });

    it('renames it in place and tells every list', async () => {
        await expect(rename()).resolves.toEqual({
            aisleId: aisle.id.getValue(),
            name: 'Boîtes',
            position: 3,
            updatedAt: LATER,
        });
        expect(ctx.aisleRepository.storedSnapshots).toEqual([
            {
                id: aisle.id.getValue(),
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                name: 'Boîtes',
                position: 3,
                version: 2,
                metadata: metadataAt(NOW, LATER),
            },
        ]);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: null,
                productId: null,
                actorId: PARTNER_B,
            },
        ]);
    });

    it.each([
        [
            'an invalid name',
            ' ',
            AS_B,
            GroceriesExceptionCodeEnum.GROCERY_AISLE_NAME_INVALID,
        ],
        [
            'another couple',
            'Boîtes',
            AS_STRANGER,
            GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_FOUND,
        ],
    ])('refuses %s', async (_label, name, context, code) => {
        await expect(rename(name, context)).rejects.toMatchObject({ code });
        expect(ctx.aisleRepository.storedSnapshots).toMatchObject([
            { name: 'Conserves', version: 1 },
        ]);
        expect(ctx.liveNotifier.changes).toEqual([]);
    });
});
