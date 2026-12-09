import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import {
    GROCERY_AISLE_MAX_COUNT,
    GROCERY_AISLE_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    NOW,
    PARTNER_B,
    idOf,
    metadataAt,
} from '../../__tests__/fixtures/groceries-test.data';

describe('Feature: add an aisle (R8)', () => {
    let ctx: GroceriesTestContext;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const create = (name = ' Bébé ', context = AS_B) =>
        ctx.createGroceryAisleUseCase().execute(context, { name });

    const givenAisles = (count: number, context = AS_A) =>
        Array.from({ length: count }, (_, index) =>
            ctx.givenAisleOf(context, `Rayon ${index}`),
        );

    it('puts the first aisle of the couple first and tells every list', async () => {
        await expect(create()).resolves.toEqual({
            aisleId: idOf(1),
            name: 'Bébé',
            position: 0,
            updatedAt: NOW,
        });
        expect(ctx.aisleRepository.storedSnapshots).toEqual([
            {
                id: idOf(1),
                coupleId: COUPLE_ID,
                ownerId: PARTNER_B,
                name: 'Bébé',
                position: 0,
                version: 1,
                metadata: metadataAt(NOW),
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

    it('puts a new aisle after the last one, whatever the gaps', async () => {
        ctx.givenAisleOf(AS_A, 'Conserves', 4);
        ctx.givenAisleOf(AS_A, 'Hygiène', 1);
        ctx.givenAisleOf(AS_STRANGER, 'Ailleurs', 9);
        await expect(create()).resolves.toMatchObject({ position: 5 });
    });

    it.each([
        ['an empty name', ' '],
        ['a name too long', 'a'.repeat(GROCERY_AISLE_NAME_MAX_LENGTH + 1)],
    ])('refuses %s', async (_label, name) => {
        await expect(create(name)).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_NAME_INVALID,
        });
        expect(ctx.aisleRepository.storedSnapshots).toEqual([]);
        expect(ctx.liveNotifier.changes).toEqual([]);
    });

    it('accepts the last aisle allowed, counting only the couple’s', async () => {
        givenAisles(GROCERY_AISLE_MAX_COUNT - 1);
        givenAisles(GROCERY_AISLE_MAX_COUNT, AS_STRANGER);
        await expect(create()).resolves.toMatchObject({
            position: GROCERY_AISLE_MAX_COUNT - 1,
        });
    });

    it('refuses one aisle more than GROCERY_AISLE_MAX_COUNT', async () => {
        givenAisles(GROCERY_AISLE_MAX_COUNT);
        await expect(create()).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_LIMIT_REACHED,
            context: { max: GROCERY_AISLE_MAX_COUNT },
        });
        expect(ctx.liveNotifier.changes).toEqual([]);
    });
});
