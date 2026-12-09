import { Injectable } from '@nestjs/common';
import { Prisma } from '@cocooning/couple-prisma/client';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import {
    GroceryAisle,
    GroceryAisleRepository,
} from '@cocooning/couple-server-business-logic/groceries';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import {
    toGroceryAisleSnapshot,
    toGroceryAisleState,
    toNewGroceryAisleRow,
} from '../mappers';
import {
    GROCERY_AISLE_CONFLICTS,
    GROCERY_AISLE_DELETE_CONFLICTS,
    groceriesConflict,
} from './groceries-conflicts';
import {
    GroceriesPrismaAccess,
    type Transaction,
} from './groceries-prisma.access';

const VERSION_CONFLICT =
    GroceriesExceptionCodeEnum.GROCERY_AISLE_VERSION_CONFLICT;
const IN_SHOP_ORDER = [
    { position: 'asc' },
    { createdAt: 'asc' },
    { id: 'asc' },
] as const;

// Create or rename is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
async function writeAisle(tx: Transaction, aisle: GroceryAisle): Promise<void> {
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

const toAisle = (row: Parameters<typeof toGroceryAisleSnapshot>[0]) =>
    GroceryAisle.fromSnapshot(toGroceryAisleSnapshot(row));

@Injectable()
export class GroceryAislePrismaRepository extends GroceryAisleRepository {
    private readonly access: GroceriesPrismaAccess;

    constructor(
        prismaService: PrismaService,
        unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(GroceryAislePrismaRepository.name);
        this.access = new GroceriesPrismaAccess(
            prismaService,
            unitOfWork,
            logger,
        );
    }

    override save(aisle: GroceryAisle): Promise<void> {
        const logContext = { aisleId: aisle.id.getValue() };
        return this.access.write(logContext, GROCERY_AISLE_CONFLICTS, (tx) =>
            writeAisle(tx, aisle),
        );
    }

    override async saveAll(aisles: ReadonlyArray<GroceryAisle>): Promise<void> {
        if (aisles.length === 0) return;
        const data = aisles.map((aisle) =>
            toNewGroceryAisleRow(aisle.toSnapshot()),
        );
        await this.access.write(
            { aisleCount: aisles.length },
            GROCERY_AISLE_CONFLICTS,
            (tx) => tx.groceryAisle.createMany({ data }),
        );
    }

    override delete(aisle: GroceryAisle): Promise<void> {
        const { coupleId, id, version } = aisle.toSnapshot();
        return this.access.write(
            { aisleId: id },
            GROCERY_AISLE_DELETE_CONFLICTS,
            async (tx) => {
                const { count } = await tx.groceryAisle.deleteMany({
                    where: { coupleId, id, version },
                });
                if (count === 0) throw groceriesConflict(VERSION_CONFLICT);
            },
        );
    }

    // R8: every aisle takes the place of its index in one statement (core.md rule 9).
    override async reorder(
        coupleId: string,
        aisleIds: ReadonlyArray<string>,
    ): Promise<void> {
        await this.access.write({ coupleId }, GROCERY_AISLE_CONFLICTS, (tx) =>
            tx.$executeRaw(Prisma.sql`
                UPDATE "grocery_aisle" AS "aisle"
                SET "position" = "ordered"."rank" - 1
                FROM unnest(${[...aisleIds]}::uuid[]) WITH ORDINALITY AS "ordered" ("id", "rank")
                WHERE "aisle"."couple_id" = ${coupleId}::uuid AND "aisle"."id" = "ordered"."id"`),
        );
    }

    override findById(
        coupleId: string,
        aisleId: string,
    ): Promise<GroceryAisle | null> {
        return this.access.read({ aisleId }, async (tx) => {
            const row = await tx.groceryAisle.findFirst({
                where: { coupleId, id: aisleId },
            });
            return row === null ? null : toAisle(row);
        });
    }

    override findAll(coupleId: string): Promise<ReadonlyArray<GroceryAisle>> {
        return this.access.read({ coupleId }, async (tx) => {
            const rows = await tx.groceryAisle.findMany({
                where: { coupleId },
                orderBy: [...IN_SHOP_ORDER],
            });
            return rows.map(toAisle);
        });
    }
}
