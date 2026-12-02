import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    WishlistException,
    WishLabel,
    WishLabelRepository,
} from '@cocooning/couple-server-business-logic/wishlist';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import { type WishLabelRow, toWishLabelSnapshot } from '../mappers';
import { appendWishlistEvents } from './wishlist-event-prisma.writer';
import { writeWishLabel } from './wish-label-prisma.writer';
import { WISH_LABEL_CONFLICTS, toWishlistConflict } from './wishlist-conflicts';

type WishLabels = PrismaService['current']['wishLabel'];

const toWishLabel = (row: WishLabelRow): WishLabel =>
    WishLabel.fromSnapshot(toWishLabelSnapshot(row));

// The soft-delete extension hides deleted labels from every read (prisma.md rule 8).
@Injectable()
export class WishLabelPrismaRepository extends WishLabelRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(WishLabelPrismaRepository.name);
    }

    // State and events in one transaction, joined by an open unit of work (concurrency.md rule 2).
    override async save(label: WishLabel): Promise<void> {
        const snapshot = label.toSnapshot();
        const events = label.getDomainEvents();
        try {
            await this.unitOfWork.run(async () => {
                const tx = this.prismaService.current;
                await writeWishLabel(tx, snapshot);
                await appendWishlistEvents(tx, snapshot.id, events);
            });
        } catch (error) {
            if (error instanceof WishlistException) throw error;
            const conflict = toWishlistConflict(error, WISH_LABEL_CONFLICTS);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to save wish label', {
                wishLabelId: snapshot.id,
                error,
            });
            throw error;
        }
    }

    override findById(
        coupleId: string,
        wishLabelId: string,
    ): Promise<WishLabel | null> {
        return this.load({ wishLabelId }, async (labels) => {
            const row = await labels.findFirst({
                where: { coupleId, id: wishLabelId },
            });
            return row === null ? null : toWishLabel(row);
        });
    }

    override findAll(coupleId: string): Promise<ReadonlyArray<WishLabel>> {
        return this.load({ coupleId }, async (labels) => {
            const rows = await labels.findMany({
                where: { coupleId },
                orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
            });
            return rows.map(toWishLabel);
        });
    }

    override countLive(coupleId: string): Promise<number> {
        return this.load({ coupleId }, (labels) =>
            labels.count({ where: { coupleId } }),
        );
    }

    // Logged by identifiers only: a label's name belongs to the couple (core.md rule 33).
    private async load<T>(
        logContext: Record<string, string>,
        read: (labels: WishLabels) => Promise<T>,
    ): Promise<T> {
        try {
            return await read(this.prismaService.current.wishLabel);
        } catch (error) {
            if (error instanceof WishlistException) throw error;
            this.logger.error('Failed to load wish labels', {
                ...logContext,
                error,
            });
            throw error;
        }
    }
}
