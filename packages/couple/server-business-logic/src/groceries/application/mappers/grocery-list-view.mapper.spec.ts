import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import { GroceryProduct } from '../../domain/models/grocery-product.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceryAisleName } from '../../domain/value-objects/grocery-aisle-name.vo';
import { GroceryProductName } from '../../domain/value-objects/grocery-product-name.vo';
import { FakeUuidV7GeneratorProvider } from '@cocooning/shared-kernel/testing';
import {
    COUPLE_ID,
    NOW,
    PARTNER_A,
} from '../../__tests__/fixtures/groceries-test.data';
import { toGroceryListView } from './grocery-list-view.mapper';

describe('Feature: the order of the products in an aisle (R3)', () => {
    beforeEach(() =>
        GroceryAisleId.configure(new FakeUuidV7GeneratorProvider()),
    );
    afterEach(() => GroceryAisleId.resetForTests());

    it('puts two names that read the same by their identifier', () => {
        const aisle = GroceryAisle.create(
            {
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                name: GroceryAisleName.from('Épicerie'),
                position: 0,
            },
            NOW,
        );
        const productOf = (name: string) =>
            GroceryProduct.create(
                {
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    name: GroceryProductName.from(name),
                    aisleId: aisle.id.getValue(),
                },
                NOW,
            );
        const first = productOf('Thé');
        const second = productOf('the');
        const view = toGroceryListView(GroceryListKindEnum.HOME, {
            aisles: [aisle],
            products: [second, first],
            missing: [],
        });
        expect(
            view.aisles[0]?.products.map(({ productId }) => productId),
        ).toEqual([first.id.getValue(), second.id.getValue()]);
    });
});
