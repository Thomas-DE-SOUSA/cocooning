import type { PrismaService } from '@cocooning/couple-prisma/nest';
import { GroceriesException } from '@cocooning/couple-server-business-logic/groceries';
import type { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import {
    type GroceriesConflicts,
    toGroceriesConflict,
} from './groceries-conflicts';

export type Transaction = PrismaService['current'];
export type LogContext = Readonly<Record<string, string | number>>;

// The reads and writes of the groceries adapters: a write joins the open unit of work or opens one
// (concurrency.md rule 2); a known constraint becomes its domain code, anything else is logged by ids and rethrown.
// Never a name in a log: it belongs to the couple (core.md rule 33).
export class GroceriesPrismaAccess {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {}

    async write<T>(
        logContext: LogContext,
        conflicts: GroceriesConflicts,
        work: (tx: Transaction) => Promise<T>,
    ): Promise<T> {
        try {
            return await this.unitOfWork.run(() =>
                work(this.prismaService.current),
            );
        } catch (error) {
            if (error instanceof GroceriesException) throw error;
            const conflict = toGroceriesConflict(error, conflicts);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to write groceries', {
                ...logContext,
                error,
            });
            throw error;
        }
    }

    async read<T>(
        logContext: LogContext,
        work: (tx: Transaction) => Promise<T>,
    ): Promise<T> {
        try {
            return await work(this.prismaService.current);
        } catch (error) {
            if (error instanceof GroceriesException) throw error;
            this.logger.error('Failed to read groceries', {
                ...logContext,
                error,
            });
            throw error;
        }
    }
}
