import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type GroceryList,
    type GroceryMissingCounts,
    type GroceryMissingProduct,
    GroceryMissingProductRepository,
} from '@cocooning/couple-server-business-logic/groceries';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import { toGroceryListColumns, toGroceryMissingProduct } from '../mappers';
import { GROCERY_MISSING_PRODUCT_CONFLICTS } from './groceries-conflicts';
import { GroceriesPrismaAccess } from './groceries-prisma.access';
import { appendGroceryEvents } from './grocery-event-prisma.writer';

// R2: the rows « il manque »; skipDuplicates writes ON CONFLICT DO NOTHING against grocery_missing_product_key, so
// marking twice keeps the first row, without a lock (decisions 0078, 0087). The events go to
// grocery_event only when a row was written or removed (decision 0081).
@Injectable()
export class GroceryMissingProductPrismaRepository extends GroceryMissingProductRepository {
    private readonly access: GroceriesPrismaAccess;

    constructor(
        prismaService: PrismaService,
        unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(GroceryMissingProductPrismaRepository.name);
        this.access = new GroceriesPrismaAccess(
            prismaService,
            unitOfWork,
            logger,
        );
    }

    override async mark(
        coupleId: string,
        lists: ReadonlyArray<GroceryList>,
        missing: GroceryMissingProduct,
        events: ReadonlyArray<DomainEvent>,
    ): Promise<void> {
        if (lists.length === 0) return;
        const data = lists.map((list) => ({
            ...toGroceryListColumns(coupleId, list),
            ...missing,
        }));
        await this.access.write(
            { productId: missing.productId },
            GROCERY_MISSING_PRODUCT_CONFLICTS,
            async (tx) => {
                const { count } = await tx.groceryMissingProduct.createMany({
                    data,
                    skipDuplicates: true,
                });
                if (count > 0) await appendGroceryEvents(tx, events);
            },
        );
    }

    override async unmark(
        coupleId: string,
        list: GroceryList,
        productId: string,
        events: ReadonlyArray<DomainEvent>,
    ): Promise<void> {
        await this.access.write(
            { productId },
            GROCERY_MISSING_PRODUCT_CONFLICTS,
            async (tx) => {
                const { count } = await tx.groceryMissingProduct.deleteMany({
                    where: {
                        ...toGroceryListColumns(coupleId, list),
                        productId,
                    },
                });
                if (count > 0) await appendGroceryEvents(tx, events);
            },
        );
    }

    override async removeAllOf(
        coupleId: string,
        productId: string,
    ): Promise<void> {
        await this.access.write(
            { productId },
            GROCERY_MISSING_PRODUCT_CONFLICTS,
            (tx) =>
                tx.groceryMissingProduct.deleteMany({
                    where: { coupleId, productId },
                }),
        );
    }

    override findByList(
        coupleId: string,
        list: GroceryList,
    ): Promise<ReadonlyArray<GroceryMissingProduct>> {
        return this.access.read({ coupleId }, async (tx) =>
            (
                await tx.groceryMissingProduct.findMany({
                    where: toGroceryListColumns(coupleId, list),
                })
            ).map(toGroceryMissingProduct),
        );
    }

    // One query for the two cards: my home and the other partner's (decision 0087).
    override countMissing(
        coupleId: string,
        mine: GroceryList,
        partner: GroceryList,
    ): Promise<GroceryMissingCounts> {
        return this.access.read({ coupleId }, async (tx) => {
            const groups = await tx.groceryMissingProduct.groupBy({
                by: ['partnerId'],
                where: {
                    coupleId,
                    partnerId: { in: [mine.partnerId, partner.partnerId] },
                },
                _count: { _all: true },
            });
            const countOf = (list: GroceryList) =>
                groups.find(({ partnerId }) => partnerId === list.partnerId)
                    ?._count._all ?? 0;
            return { mine: countOf(mine), partner: countOf(partner) };
        });
    }
}
