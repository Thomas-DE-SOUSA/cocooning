import { Injectable } from '@nestjs/common';
import type { Prisma } from '@cocooning/couple-prisma/client';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    GiftIdea,
    GiftIdeaRepository,
    WishlistException,
} from '@cocooning/couple-server-business-logic/wishlist';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import { type GiftIdeaRow, toGiftIdeaSnapshot } from '../mappers';
import { GIFT_IDEA_CONFLICTS, toWishlistConflict } from './wishlist-conflicts';
import { writeGiftIdea } from './gift-idea-prisma.writer';

type GiftIdeas = PrismaService['current']['giftIdea'];

// « Mes idées »: the ideas not planned first, then the desire rank, the newest first.
const GIFT_IDEA_ORDER: Prisma.GiftIdeaOrderByWithRelationInput[] = [
    { planned: 'asc' },
    { desireRank: 'asc' },
    { createdAt: 'desc' },
    { id: 'desc' },
];

const toGiftIdea = (row: GiftIdeaRow): GiftIdea =>
    GiftIdea.fromSnapshot(toGiftIdeaSnapshot(row));

// Every read filters on the couple and the author (R13, core.md rule 27); no query joins a wish or a claim, and no
// outbox row is written (decision 0067). The soft-delete extension hides deleted ideas.
@Injectable()
export class GiftIdeaPrismaRepository extends GiftIdeaRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(GiftIdeaPrismaRepository.name);
    }

    // The read of the version and the write in one transaction (concurrency.md rule 5), joined by an open unit of work.
    override async save(giftIdea: GiftIdea): Promise<void> {
        const snapshot = giftIdea.toSnapshot();
        try {
            await this.unitOfWork.run(() =>
                writeGiftIdea(this.prismaService.current, snapshot),
            );
        } catch (error) {
            if (error instanceof WishlistException) throw error;
            const conflict = toWishlistConflict(error, GIFT_IDEA_CONFLICTS);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to save gift idea', {
                giftIdeaId: snapshot.id,
                error,
            });
            throw error;
        }
    }

    override findOwnById(
        coupleId: string,
        ownerId: string,
        giftIdeaId: string,
    ): Promise<GiftIdea | null> {
        return this.load({ giftIdeaId }, async (giftIdeas) => {
            const row = await giftIdeas.findFirst({
                where: { coupleId, ownerId, id: giftIdeaId },
            });
            return row === null ? null : toGiftIdea(row);
        });
    }

    override findAllOwn(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<GiftIdea>> {
        return this.load({ coupleId }, async (giftIdeas) => {
            const rows = await giftIdeas.findMany({
                where: { coupleId, ownerId },
                orderBy: GIFT_IDEA_ORDER,
            });
            return rows.map(toGiftIdea);
        });
    }

    // Logged by identifiers only: titles, details and links belong to the couple (core.md rule 33).
    private async load<T>(
        logContext: Record<string, string>,
        read: (giftIdeas: GiftIdeas) => Promise<T>,
    ): Promise<T> {
        try {
            return await read(this.prismaService.current.giftIdea);
        } catch (error) {
            if (error instanceof WishlistException) throw error;
            this.logger.error('Failed to load gift ideas', {
                ...logContext,
                error,
            });
            throw error;
        }
    }
}
