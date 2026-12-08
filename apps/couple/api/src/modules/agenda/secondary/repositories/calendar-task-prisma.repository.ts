import { Injectable } from '@nestjs/common';
import type { Prisma } from '@cocooning/couple-prisma/client';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    AgendaException,
    CalendarTask,
    CalendarTaskRepository,
} from '@cocooning/couple-server-business-logic/agenda';
import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import {
    CALENDAR_TASK_INCLUDE,
    type CalendarTaskRow,
    toCalendarTaskSnapshot,
} from '../mappers';
import { appendAgendaEvents } from './agenda-event-prisma.writer';
import { writeCalendarTask } from './calendar-task-prisma.writer';
import { toCalendarTaskVersionConflict } from './calendar-task-version-conflict';

type CalendarTasks = PrismaService['current']['calendarTask'];

const toCalendarTask = (row: CalendarTaskRow): CalendarTask =>
    CalendarTask.fromSnapshot(toCalendarTaskSnapshot(row));

// R20: the shared tasks of the couple and the partner's own private tasks, in the query (core-backend.md rule 12).
const visibleTo = (
    coupleId: string,
    userId: string,
): Prisma.CalendarTaskWhereInput => ({
    coupleId,
    OR: [
        { visibility: CalendarEventVisibilityEnum.SHARED },
        { ownerId: userId },
    ],
});

// The soft-delete extension hides deleted tasks from every read.
@Injectable()
export class CalendarTaskPrismaRepository extends CalendarTaskRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(CalendarTaskPrismaRepository.name);
    }

    // State, completions and events in one transaction, joined by an open unit of work (concurrency.md rule 2).
    override async save(calendarTask: CalendarTask): Promise<void> {
        const snapshot = calendarTask.toSnapshot();
        const events = calendarTask.getDomainEvents();
        try {
            await this.unitOfWork.run(async () => {
                const tx = this.prismaService.current;
                await writeCalendarTask(tx, snapshot);
                await appendAgendaEvents(tx, snapshot.id, events);
            });
        } catch (error) {
            if (error instanceof AgendaException) throw error;
            const conflict = toCalendarTaskVersionConflict(error);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to save calendar task', {
                calendarTaskId: snapshot.id,
                error,
            });
            throw error;
        }
    }

    override findVisibleById(
        coupleId: string,
        userId: string,
        calendarTaskId: string,
    ): Promise<CalendarTask | null> {
        return this.load({ calendarTaskId }, async (calendarTasks) => {
            const row = await calendarTasks.findFirst({
                where: { ...visibleTo(coupleId, userId), id: calendarTaskId },
                include: CALENDAR_TASK_INCLUDE,
            });
            return row === null ? null : toCalendarTask(row);
        });
    }

    override findVisible(
        coupleId: string,
        userId: string,
    ): Promise<ReadonlyArray<CalendarTask>> {
        return this.load({ coupleId }, async (calendarTasks) => {
            const rows = await calendarTasks.findMany({
                where: visibleTo(coupleId, userId),
                include: CALENDAR_TASK_INCLUDE,
                orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
            });
            return rows.map(toCalendarTask);
        });
    }

    // Logged by identifiers only: titles and days belong to the couple (core.md rule 33).
    private async load<T>(
        logContext: Record<string, string>,
        read: (calendarTasks: CalendarTasks) => Promise<T>,
    ): Promise<T> {
        try {
            return await read(this.prismaService.current.calendarTask);
        } catch (error) {
            if (error instanceof AgendaException) throw error;
            this.logger.error('Failed to load calendar tasks', {
                ...logContext,
                error,
            });
            throw error;
        }
    }
}
