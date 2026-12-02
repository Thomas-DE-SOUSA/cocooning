import { Injectable } from '@nestjs/common';
import type { Prisma } from '@cocooning/couple-prisma/client';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    Wish,
    type WishLabel,
    WishRepository,
    WishlistException,
} from '@cocooning/couple-server-business-logic/wishlist';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import { type WishRow, toWishSnapshot } from '../mappers';
import { appendWishlistEvents } from './wishlist-event-prisma.writer';
import { WISH_CONFLICTS, toWishlistConflict } from './wishlist-conflicts';
import { writeWish } from './wish-prisma.writer';

type Wishes = PrismaService['current']['wish'];

// R4 in the query: the desire rank, then the newest first.
const WISH_ORDER: Prisma.WishOrderByWithRelationInput[] = [
    { desireRank: 'asc' },
    { createdAt: 'desc' },
    { id: 'desc' },
];

const toWish = (row: WishRow): Wish => Wish.fromSnapshot(toWishSnapshot(row));

// No read here touches wishlist_wish_claim (R7, decision 0061); the soft-delete extension hides deleted wishes.
@Injectable()
export class WishPrismaRepository extends WishRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(WishPrismaRepository.name);
    }

    // State and events in one transaction, joined by an open unit of work (concurrency.md rule 2).
    override async save(wish: Wish): Promise<void> {
        const snapshot = wish.toSnapshot();
        const events = wish.getDomainEvents();
        try {
            await this.unitOfWork.run(async () => {
                const tx = this.prismaService.current;
                await writeWish(tx, snapshot);
                await appendWishlistEvents(tx, snapshot.id, events);
            });
        } catch (error) {
            if (error instanceof WishlistException) throw error;
            const conflict = toWishlistConflict(error, WISH_CONFLICTS);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to save wish', {
                wishId: snapshot.id,
                error,
            });
            throw error;
        }
    }

    override findById(coupleId: string, wishId: string): Promise<Wish | null> {
        return this.load({ wishId }, async (wishes) => {
            const row = await wishes.findFirst({
                where: { coupleId, id: wishId },
            });
            return row === null ? null : toWish(row);
        });
    }

    override findAllOf(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<Wish>> {
        return this.list(coupleId, { ownerId });
    }

    override findAllOfPartner(
        coupleId: string,
        readerId: string,
    ): Promise<ReadonlyArray<Wish>> {
        return this.list(coupleId, { ownerId: { not: readerId } });
    }

    override findByIds(
        coupleId: string,
        wishIds: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<Wish>> {
        return this.list(coupleId, { id: { in: [...wishIds] } });
    }

    // R6: one statement in the open unit of work; label_id only, so the versions of the wishes do not move.
    override clearLabel(label: WishLabel): Promise<void> {
        const wishLabelId = label.id.getValue();
        return this.load({ wishLabelId }, async (wishes) => {
            await wishes.updateMany({
                where: { coupleId: label.coupleId, labelId: wishLabelId },
                data: { labelId: null },
            });
        });
    }

    private list(
        coupleId: string,
        where: Prisma.WishWhereInput,
    ): Promise<ReadonlyArray<Wish>> {
        return this.load({ coupleId }, async (wishes) => {
            const rows = await wishes.findMany({
                where: { ...where, coupleId },
                orderBy: WISH_ORDER,
            });
            return rows.map(toWish);
        });
    }

    // Logged by identifiers only: titles, details and links belong to the couple (core.md rule 33).
    private async load<T>(
        logContext: Record<string, string>,
        read: (wishes: Wishes) => Promise<T>,
    ): Promise<T> {
        try {
            return await read(this.prismaService.current.wish);
        } catch (error) {
            if (error instanceof WishlistException) throw error;
            this.logger.error('Failed to load wishes', {
                ...logContext,
                error,
            });
            throw error;
        }
    }
}
