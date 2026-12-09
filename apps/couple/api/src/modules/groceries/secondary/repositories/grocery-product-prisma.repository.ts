import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import {
    GroceryProduct,
    GroceryProductRepository,
} from '@cocooning/couple-server-business-logic/groceries';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import {
    toGroceryProductSnapshot,
    toGroceryProductState,
    toNewGroceryProductRow,
} from '../mappers';
import {
    GROCERY_PRODUCT_CONFLICTS,
    groceriesConflict,
} from './groceries-conflicts';
import {
    GroceriesPrismaAccess,
    type Transaction,
} from './groceries-prisma.access';

const VERSION_CONFLICT =
    GroceriesExceptionCodeEnum.GROCERY_PRODUCT_VERSION_CONFLICT;

// Create or edit is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
async function writeProduct(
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

const toProduct = (row: Parameters<typeof toGroceryProductSnapshot>[0]) =>
    GroceryProduct.fromSnapshot(toGroceryProductSnapshot(row));

@Injectable()
export class GroceryProductPrismaRepository extends GroceryProductRepository {
    private readonly access: GroceriesPrismaAccess;

    constructor(
        prismaService: PrismaService,
        unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(GroceryProductPrismaRepository.name);
        this.access = new GroceriesPrismaAccess(
            prismaService,
            unitOfWork,
            logger,
        );
    }

    override save(product: GroceryProduct): Promise<void> {
        const logContext = { productId: product.id.getValue() };
        return this.access.write(logContext, GROCERY_PRODUCT_CONFLICTS, (tx) =>
            writeProduct(tx, product),
        );
    }

    override async saveAll(
        products: ReadonlyArray<GroceryProduct>,
    ): Promise<void> {
        if (products.length === 0) return;
        const data = products.map((product) =>
            toNewGroceryProductRow(product.toSnapshot()),
        );
        await this.access.write(
            { productCount: products.length },
            GROCERY_PRODUCT_CONFLICTS,
            (tx) => tx.groceryProduct.createMany({ data }),
        );
    }

    override delete(product: GroceryProduct): Promise<void> {
        const { coupleId, id, version } = product.toSnapshot();
        return this.access.write(
            { productId: id },
            GROCERY_PRODUCT_CONFLICTS,
            async (tx) => {
                const { count } = await tx.groceryProduct.deleteMany({
                    where: { coupleId, id, version },
                });
                if (count === 0) throw groceriesConflict(VERSION_CONFLICT);
            },
        );
    }

    override findById(
        coupleId: string,
        productId: string,
    ): Promise<GroceryProduct | null> {
        return this.first({ productId }, { coupleId, id: productId });
    }

    override findByNormalizedName(
        coupleId: string,
        normalizedName: string,
    ): Promise<GroceryProduct | null> {
        return this.first({ coupleId }, { coupleId, normalizedName });
    }

    override findAll(coupleId: string): Promise<ReadonlyArray<GroceryProduct>> {
        return this.access.read({ coupleId }, async (tx) =>
            (
                await tx.groceryProduct.findMany({
                    where: { coupleId },
                    orderBy: { id: 'asc' },
                })
            ).map(toProduct),
        );
    }

    override count(coupleId: string): Promise<number> {
        return this.access.read({ coupleId }, (tx) =>
            tx.groceryProduct.count({ where: { coupleId } }),
        );
    }

    override countInAisle(coupleId: string, aisleId: string): Promise<number> {
        return this.access.read({ aisleId }, (tx) =>
            tx.groceryProduct.count({ where: { coupleId, aisleId } }),
        );
    }

    private first(
        logContext: Record<string, string>,
        where: { coupleId: string; id?: string; normalizedName?: string },
    ): Promise<GroceryProduct | null> {
        return this.access.read(logContext, async (tx) => {
            const row = await tx.groceryProduct.findFirst({ where });
            return row === null ? null : toProduct(row);
        });
    }
}
