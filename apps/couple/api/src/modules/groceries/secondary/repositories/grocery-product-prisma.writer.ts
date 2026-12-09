import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import type { GroceryProduct } from '@cocooning/couple-server-business-logic/groceries';
import { toGroceryProductState, toNewGroceryProductRow } from '../mappers';
import { groceriesConflict } from './groceries-conflicts';
import type { Transaction } from './groceries-prisma.access';

const VERSION_CONFLICT =
    GroceriesExceptionCodeEnum.GROCERY_PRODUCT_VERSION_CONFLICT;

// Create or edit is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
export async function writeProduct(
    tx: Transaction,
    product: GroceryProduct,
): Promise<void> {
    const snapshot = product.toSnapshot();
    const where = { coupleId: snapshot.coupleId, id: snapshot.id };
    const stored = await tx.groceryProduct.findFirst({
        where,
        select: { id: true },
    });
    if (stored === null) {
        await tx.groceryProduct.create({
            data: toNewGroceryProductRow(snapshot),
        });
        return;
    }
    const { count } = await tx.groceryProduct.updateMany({
        where: { ...where, version: snapshot.version },
        data: { ...toGroceryProductState(snapshot), version: { increment: 1 } },
    });
    if (count === 0) throw groceriesConflict(VERSION_CONFLICT);
}

// New rows only (the starter set), in one statement (core.md rule 9).
export async function writeNewProducts(
    tx: Transaction,
    products: ReadonlyArray<GroceryProduct>,
): Promise<void> {
    await tx.groceryProduct.createMany({
        data: products.map((product) =>
            toNewGroceryProductRow(product.toSnapshot()),
        ),
    });
}
