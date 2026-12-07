import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    OutingLabel,
    OutingLabelRepository,
    OutingsException,
} from '@cocooning/couple-server-business-logic/outings';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import { type OutingLabelRow, toOutingLabelSnapshot } from '../mappers';
import { appendOutingEvents } from './outings-event-prisma.writer';
import {
    writeNewOutingLabels,
    writeOutingLabel,
} from './outing-label-prisma.writer';
import { OUTING_LABEL_CONFLICTS, toOutingsConflict } from './outings-conflicts';

type OutingLabels = PrismaService['current']['outingLabel'];

const toOutingLabel = (row: OutingLabelRow): OutingLabel =>
    OutingLabel.fromSnapshot(toOutingLabelSnapshot(row));

// The soft-delete extension hides deleted labels from every read (prisma.md rule 8).
@Injectable()
export class OutingLabelPrismaRepository extends OutingLabelRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(OutingLabelPrismaRepository.name);
    }

    override save(label: OutingLabel): Promise<void> {
        const snapshot = label.toSnapshot();
        return this.write({ outingLabelId: snapshot.id }, async (tx) => {
            await writeOutingLabel(tx, snapshot);
            await appendOutingEvents(tx, snapshot.id, label.getDomainEvents());
        });
    }

    override async saveAll(labels: ReadonlyArray<OutingLabel>): Promise<void> {
        if (labels.length === 0) return;
        await this.write({ outingLabelCount: labels.length }, (tx) =>
            writeNewOutingLabels(tx, labels),
        );
    }

    override findById(
        coupleId: string,
        outingLabelId: string,
    ): Promise<OutingLabel | null> {
        return this.load({ outingLabelId }, async (labels) => {
            const row = await labels.findFirst({
                where: { coupleId, id: outingLabelId },
            });
            return row === null ? null : toOutingLabel(row);
        });
    }

    override findAll(coupleId: string): Promise<ReadonlyArray<OutingLabel>> {
        return this.load({ coupleId }, async (labels) => {
            const rows = await labels.findMany({
                where: { coupleId },
                orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
            });
            return rows.map(toOutingLabel);
        });
    }

    override countLive(coupleId: string): Promise<number> {
        return this.load({ coupleId }, (labels) =>
            labels.count({ where: { coupleId } }),
        );
    }

    // State and events in one transaction, joined by an open unit of work (concurrency.md rule 2).
    private async write(
        logContext: Record<string, string | number>,
        work: (tx: PrismaService['current']) => Promise<void>,
    ): Promise<void> {
        try {
            await this.unitOfWork.run(() => work(this.prismaService.current));
        } catch (error) {
            if (error instanceof OutingsException) throw error;
            const conflict = toOutingsConflict(error, OUTING_LABEL_CONFLICTS);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to save outing labels', {
                ...logContext,
                error,
            });
            throw error;
        }
    }

    // Logged by identifiers only: a label's name belongs to the couple (core.md rule 33).
    private async load<T>(
        logContext: Record<string, string>,
        read: (labels: OutingLabels) => Promise<T>,
    ): Promise<T> {
        try {
            return await read(this.prismaService.current.outingLabel);
        } catch (error) {
            if (error instanceof OutingsException) throw error;
            this.logger.error('Failed to load outing labels', {
                ...logContext,
                error,
            });
            throw error;
        }
    }
}
