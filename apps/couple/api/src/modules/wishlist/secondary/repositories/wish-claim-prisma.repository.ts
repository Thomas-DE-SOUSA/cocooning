import { Injectable } from '@nestjs/common';
import type { Prisma } from '@cocooning/couple-prisma/client';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type Wish,
    WishClaim,
    WishClaimRepository,
    WishlistException,
} from '@cocooning/couple-server-business-logic/wishlist';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import {
    type WishClaimRow,
    toDeletedAtColumn,
    toWishClaimSnapshot,
} from '../mappers';
import { appendWishlistEvents } from './wishlist-event-prisma.writer';
import { WISH_CLAIM_CONFLICTS, toWishlistConflict } from './wishlist-conflicts';
import { writeWishClaim } from './wish-claim-prisma.writer';

type WishClaims = PrismaService['current']['wishClaim'];

const CREATION_ORDER: Prisma.WishClaimOrderByWithRelationInput[] = [
    { createdAt: 'asc' },
    { id: 'asc' },
];

const toWishClaim = (row: WishClaimRow): WishClaim =>
    WishClaim.fromSnapshot(toWishClaimSnapshot(row));

// R7, R8: every read filters by the giver (owner_id), except findByWish, which only feeds the giver's notification.
@Injectable()
export class WishClaimPrismaRepository extends WishClaimRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(WishClaimPrismaRepository.name);
    }

    override async save(claim: WishClaim): Promise<void> {
        const snapshot = claim.toSnapshot();
        const events = claim.getDomainEvents();
        try {
            await this.unitOfWork.run(async () => {
                const tx = this.prismaService.current;
                await writeWishClaim(tx, snapshot);
                await appendWishlistEvents(tx, snapshot.id, events);
            });
        } catch (error) {
            if (error instanceof WishlistException) throw error;
            const conflict = toWishlistConflict(error, WISH_CLAIM_CONFLICTS);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to save wish claim', {
                wishClaimId: snapshot.id,
                error,
            });
            throw error;
        }
    }

    override findOwnByWish(
        coupleId: string,
        ownerId: string,
        wishId: string,
    ): Promise<WishClaim | null> {
        return this.first(wishId, { coupleId, ownerId, wishId });
    }

    override findAllOwn(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<WishClaim>> {
        return this.load({ coupleId }, async (claims) => {
            const rows = await claims.findMany({
                where: { coupleId, ownerId },
                orderBy: CREATION_ORDER,
            });
            return rows.map(toWishClaim);
        });
    }

    override findClaimedWishIdsOf(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<string>> {
        return this.load({ coupleId }, async (claims) => {
            const rows = await claims.findMany({
                where: { coupleId, ownerId },
                select: { wishId: true },
            });
            return rows.map(({ wishId }) => wishId);
        });
    }

    override findByWish(
        coupleId: string,
        wishId: string,
    ): Promise<WishClaim | null> {
        return this.first(wishId, { coupleId, wishId });
    }

    // R12: in the open unit of work, the live claim of the deleted wish goes softly with it, without an event of its own.
    override deleteOfWish(wish: Wish): Promise<void> {
        const { id, coupleId, metadata } = wish.toSnapshot();
        return this.load({ wishId: id }, async (claims) => {
            await claims.updateMany({
                where: { coupleId, wishId: id, deletedAt: null },
                data: {
                    updatedAt: new Date(metadata.updatedAt),
                    deletedAt: toDeletedAtColumn(metadata.deletedAt),
                },
            });
        });
    }

    private first(
        wishId: string,
        where: Prisma.WishClaimWhereInput,
    ): Promise<WishClaim | null> {
        return this.load({ wishId }, async (claims) => {
            const row = await claims.findFirst({ where });
            return row === null ? null : toWishClaim(row);
        });
    }

    // Logged by identifiers only, never who gives what to whom beyond them (core.md rule 33).
    private async load<T>(
        logContext: Record<string, string>,
        read: (claims: WishClaims) => Promise<T>,
    ): Promise<T> {
        try {
            return await read(this.prismaService.current.wishClaim);
        } catch (error) {
            if (error instanceof WishlistException) throw error;
            this.logger.error('Failed to load wish claims', {
                ...logContext,
                error,
            });
            throw error;
        }
    }
}
