import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import type { GroceryAisle } from '@cocooning/couple-server-business-logic/groceries';
import { toGroceryAisleState, toNewGroceryAisleRow } from '../mappers';
import { groceriesConflict } from './groceries-conflicts';
import type { Transaction } from './groceries-prisma.access';

const VERSION_CONFLICT =
    GroceriesExceptionCodeEnum.GROCERY_AISLE_VERSION_CONFLICT;

// Create or rename is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
export async function writeAisle(
    tx: Transaction,
    aisle: GroceryAisle,
): Promise<void> {
    const snapshot = aisle.toSnapshot();
    const where = { coupleId: snapshot.coupleId, id: snapshot.id };
    const stored = await tx.groceryAisle.findFirst({
        where,
        select: { id: true },
    });
    if (stored === null) {
        await tx.groceryAisle.create({ data: toNewGroceryAisleRow(snapshot) });
        return;
    }
    const { count } = await tx.groceryAisle.updateMany({
        where: { ...where, version: snapshot.version },
        data: { ...toGroceryAisleState(snapshot), version: { increment: 1 } },
    });
    if (count === 0) throw groceriesConflict(VERSION_CONFLICT);
}

// New rows only (the starter set), in one statement (core.md rule 9).
export async function writeNewAisles(
    tx: Transaction,
    aisles: ReadonlyArray<GroceryAisle>,
): Promise<void> {
    await tx.groceryAisle.createMany({
        data: aisles.map((aisle) => toNewGroceryAisleRow(aisle.toSnapshot())),
    });
}
