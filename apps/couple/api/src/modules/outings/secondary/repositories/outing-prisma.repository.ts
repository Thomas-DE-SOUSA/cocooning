import { Injectable } from '@nestjs/common';
import type { Prisma } from '@cocooning/couple-prisma/client';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    Outing,
    OutingRepository,
    OutingsException,
    byLatestMemory,
} from '@cocooning/couple-server-business-logic/outings';
import {
    type OutingStatus,
    OutingStatusEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import { OUTING_INCLUDE, type OutingRow, toOutingSnapshot } from '../mappers';
import { appendOutingEvents } from './outings-event-prisma.writer';
import { OUTING_CONFLICTS, toOutingsConflict } from './outings-conflicts';
import { writeOuting } from './outing-prisma.writer';

type Outings = PrismaService['current']['outing'];

const toOuting = (row: OutingRow): Outing =>
    Outing.fromSnapshot(toOutingSnapshot(row));

// R1: a shared date, or a private date of the reader; written in every where, never checked after loading.
const visibleTo = (
    coupleId: string,
    readerId: string,
): Prisma.OutingWhereInput => ({
    coupleId,
    OR: [{ visibility: OutingVisibilityEnum.SHARED }, { ownerId: readerId }],
});

// « Souvenirs » sorts on the most recent memory, read with the dates: a handful of rows for two (decision 0069).
const inOrder = (
    outings: ReadonlyArray<Outing>,
    status: OutingStatus,
): ReadonlyArray<Outing> =>
    status === OutingStatusEnum.DONE
        ? [...outings].sort((left, right) =>
              byLatestMemory(left.toSnapshot(), right.toSnapshot()),
          )
        : outings;

// The soft-delete extension hides deleted dates from every read, counts included.
@Injectable()
export class OutingPrismaRepository extends OutingRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(OutingPrismaRepository.name);
    }

    // State, memories and events in one transaction, joined by an open unit of work (concurrency.md rule 2).
    override async save(outing: Outing): Promise<void> {
        const snapshot = outing.toSnapshot();
        try {
            await this.unitOfWork.run(async () => {
                const tx = this.prismaService.current;
                await writeOuting(tx, snapshot);
                await appendOutingEvents(
                    tx,
                    snapshot.id,
                    outing.getDomainEvents(),
                );
            });
        } catch (error) {
            if (error instanceof OutingsException) throw error;
            const conflict = toOutingsConflict(error, OUTING_CONFLICTS);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to save outing', {
                outingId: snapshot.id,
                error,
            });
            throw error;
        }
    }

    override findVisibleById(
        coupleId: string,
        readerId: string,
        outingId: string,
    ): Promise<Outing | null> {
        return this.load({ outingId }, async (outings) => {
            const row = await outings.findFirst({
                where: { ...visibleTo(coupleId, readerId), id: outingId },
                include: OUTING_INCLUDE,
            });
            return row === null ? null : toOuting(row);
        });
    }

    override findVisibleByStatus(
        coupleId: string,
        readerId: string,
        status: OutingStatus,
    ): Promise<ReadonlyArray<Outing>> {
        return this.load({ coupleId }, async (outings) => {
            const rows = await outings.findMany({
                where: { ...visibleTo(coupleId, readerId), status },
                include: OUTING_INCLUDE,
                orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            });
            return inOrder(rows.map(toOuting), status);
        });
    }

    override countVisibleWithLabel(
        coupleId: string,
        readerId: string,
        outingLabelId: string,
    ): Promise<number> {
        return this.load({ outingLabelId }, (outings) =>
            outings.count({
                where: {
                    ...visibleTo(coupleId, readerId),
                    labelId: outingLabelId,
                },
            }),
        );
    }

    // Logged by identifiers only: names, addresses and notes belong to the couple (core.md rule 33).
    private async load<T>(
        logContext: Record<string, string>,
        read: (outings: Outings) => Promise<T>,
    ): Promise<T> {
        try {
            return await read(this.prismaService.current.outing);
        } catch (error) {
            if (error instanceof OutingsException) throw error;
            this.logger.error('Failed to load outings', {
                ...logContext,
                error,
            });
            throw error;
        }
    }
}
