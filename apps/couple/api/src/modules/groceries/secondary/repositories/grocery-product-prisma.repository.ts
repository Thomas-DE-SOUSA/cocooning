import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import {
    GroceryProduct,
    GroceryProductRepository,
} from '@cocooning/couple-server-business-logic/groceries';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import { toGroceryProductSnapshot } from '../mappers';
import {
    GROCERY_PRODUCT_CONFLICTS,
    groceriesConflict,
} from './groceries-conflicts';
import { GroceriesPrismaAccess } from './groceries-prisma.access';
import { appendGroceryEvents } from './grocery-event-prisma.writer';
import {
    writeProduct,
    writeNewProducts,
} from './grocery-product-prisma.writer';

const VERSION_CONFLICT =
    GroceriesExceptionCodeEnum.GROCERY_PRODUCT_VERSION_CONFLICT;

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
        return this.access.write(
            logContext,
            GROCERY_PRODUCT_CONFLICTS,
            async (tx) => {
                await writeProduct(tx, product);
                await appendGroceryEvents(tx, product.getDomainEvents());
            },
        );
    }

    override async saveAll(
        products: ReadonlyArray<GroceryProduct>,
    ): Promise<void> {
        if (products.length === 0) return;
        await this.access.write(
            { productCount: products.length },
            GROCERY_PRODUCT_CONFLICTS,
            (tx) => writeNewProducts(tx, products),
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
                await appendGroceryEvents(tx, product.getDomainEvents());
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
