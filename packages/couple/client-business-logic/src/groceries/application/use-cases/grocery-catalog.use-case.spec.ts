import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeGroceryAislesGateway } from '../../../testing/fake-grocery-aisles.gateway';
import { FakeGroceryProductsGateway } from '../../../testing/fake-grocery-products.gateway';
import {
    A_GROCERY_AISLE_LIST,
    A_GROCERY_PRODUCT,
    A_HYGIENE_GROCERY_AISLE,
} from '../../../testing/groceries-fixtures';
import { CreateGroceryAisleUseCase } from './create-grocery-aisle.use-case';
import { CreateGroceryProductUseCase } from './create-grocery-product.use-case';
import { CreateStarterGroceryAislesUseCase } from './create-starter-grocery-aisles.use-case';
import { DeleteGroceryAisleUseCase } from './delete-grocery-aisle.use-case';
import { DeleteGroceryProductUseCase } from './delete-grocery-product.use-case';
import { EditGroceryProductUseCase } from './edit-grocery-product.use-case';
import { RenameGroceryAisleUseCase } from './rename-grocery-aisle.use-case';
import { ReorderGroceryAislesUseCase } from './reorder-grocery-aisles.use-case';

const AISLE_ID = A_HYGIENE_GROCERY_AISLE.aisleId;
const PRODUCT_ID = A_GROCERY_PRODUCT.productId;
const COCONUT = { name: 'Lait de coco', aisleId: AISLE_ID };

describe('Feature: the products of the couple from the PWA (R6, R7)', () => {
    let gateway: FakeGroceryProductsGateway;

    beforeEach(() => {
        gateway = new FakeGroceryProductsGateway();
    });

    it('creates a product missing in the list it was typed in, or missing nowhere', async () => {
        const create = new CreateGroceryProductUseCase(gateway);
        await expect(
            create.execute(
                { ...COCONUT, missing: true },
                GroceryListKindEnum.MINE,
            ),
        ).resolves.toEqual(ok({ ...A_GROCERY_PRODUCT, ...COCONUT }));
        await create.execute(
            { ...COCONUT, missing: false },
            GroceryListKindEnum.PARTNER,
        );
        expect(gateway.calls).toEqual([
            { operation: 'create', request: { ...COCONUT, missingIn: 'MINE' } },
            { operation: 'create', request: { ...COCONUT, missingIn: null } },
        ]);
    });

    it('edits and deletes a product', async () => {
        await new EditGroceryProductUseCase(gateway).execute(
            PRODUCT_ID,
            COCONUT,
        );
        await expect(
            new DeleteGroceryProductUseCase(gateway).execute(PRODUCT_ID),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls).toEqual([
            { operation: 'edit', productId: PRODUCT_ID, request: COCONUT },
            { operation: 'delete', productId: PRODUCT_ID },
        ]);
    });

    it('returns a name already taken with its product', async () => {
        const taken = {
            code: ApiErrorCodeEnum.CONFLICT,
            message: 'Name taken',
            backendCode: 'GROCERY_PRODUCT_NAME_TAKEN',
            context: { productId: PRODUCT_ID },
        };
        gateway.givenRefusal(taken);
        await expect(
            new EditGroceryProductUseCase(gateway).execute(PRODUCT_ID, COCONUT),
        ).resolves.toEqual(fail(taken));
    });
});

describe('Feature: the aisles of the couple from the PWA (R8, R9)', () => {
    let gateway: FakeGroceryAislesGateway;

    beforeEach(() => {
        gateway = new FakeGroceryAislesGateway();
    });

    it('asks for the starter aisles, creates, renames and reorders', async () => {
        await expect(
            new CreateStarterGroceryAislesUseCase(gateway).execute(),
        ).resolves.toEqual(ok(A_GROCERY_AISLE_LIST));
        await new CreateGroceryAisleUseCase(gateway).execute({ name: 'Bébé' });
        await new RenameGroceryAisleUseCase(gateway).execute(AISLE_ID, {
            name: 'Salle de bain',
        });
        await expect(
            new ReorderGroceryAislesUseCase(gateway).execute(['b', 'a']),
        ).resolves.toEqual(ok(A_GROCERY_AISLE_LIST));
        expect(gateway.calls).toEqual([
            { operation: 'createStarter' },
            { operation: 'create', request: { name: 'Bébé' } },
            {
                operation: 'rename',
                aisleId: AISLE_ID,
                request: { name: 'Salle de bain' },
            },
            { operation: 'reorder', request: { aisleIds: ['b', 'a'] } },
        ]);
    });

    it('returns an aisle that still holds products with their count', async () => {
        const notEmpty = {
            code: ApiErrorCodeEnum.CONFLICT,
            message: 'Aisle not empty',
            backendCode: 'GROCERY_AISLE_NOT_EMPTY',
            context: { productCount: 2 },
        };
        gateway.givenRefusal(notEmpty);
        await expect(
            new DeleteGroceryAisleUseCase(gateway).execute(AISLE_ID),
        ).resolves.toEqual(fail(notEmpty));
        expect(gateway.calls).toEqual([
            { operation: 'delete', aisleId: AISLE_ID },
        ]);
    });
});
