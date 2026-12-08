import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    AgendaException,
    CalendarTask,
    CalendarTaskRepository,
} from '@cocooning/couple-server-business-logic/agenda';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import {
    CALENDAR_TASK_INCLUDE,
    type CalendarTaskRow,
    toCalendarTaskSnapshot,
} from '../mappers';
import { appendAgendaEvents } from './agenda-event-prisma.writer';
import {
    CREATION_ORDER,
    visibleTo,
    withReminderDue,
} from './calendar-task-prisma.filters';
import { writeCalendarTask } from './calendar-task-prisma.writer';
import { writeCalendarTaskReminders } from './calendar-task-reminder-prisma.writer';
import { toCalendarTaskVersionConflict } from './calendar-task-version-conflict';

type Transaction = PrismaService['current'];
type CalendarTasks = Transaction['calendarTask'];

const toCalendarTask = (row: CalendarTaskRow): CalendarTask =>
    CalendarTask.fromSnapshot(toCalendarTaskSnapshot(row));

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

    // State, completions and events in one transaction.
    override save(calendarTask: CalendarTask): Promise<void> {
        const snapshot = calendarTask.toSnapshot();
        const events = calendarTask.getDomainEvents();
        return this.write([snapshot.id], async (tx) => {
            await writeCalendarTask(tx, snapshot);
            await appendAgendaEvents(tx, snapshot.id, events);
        });
    }

    override async saveReminders(
        calendarTasks: ReadonlyArray<CalendarTask>,
    ): Promise<void> {
        if (calendarTasks.length === 0) return;
        await this.write(
            calendarTasks.map((task) => task.id.getValue()),
            (tx) => writeCalendarTaskReminders(tx, calendarTasks),
        );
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
                orderBy: CREATION_ORDER,
            });
            return rows.map(toCalendarTask);
        });
    }

    override findWithReminderDue(
        day: string,
        time: string,
    ): Promise<ReadonlyArray<CalendarTask>> {
        return this.load({ reminderDay: day }, async (calendarTasks) => {
            const rows = await calendarTasks.findMany({
                where: withReminderDue(day, time),
                include: CALENDAR_TASK_INCLUDE,
                orderBy: CREATION_ORDER,
            });
            return rows.map(toCalendarTask);
        });
    }

    // State and events in one transaction, joined by an open unit of work (concurrency.md rule 2).
    private async write(
        calendarTaskIds: ReadonlyArray<string>,
        work: (tx: Transaction) => Promise<void>,
    ): Promise<void> {
        try {
            await this.unitOfWork.run(() => work(this.prismaService.current));
        } catch (error) {
            if (error instanceof AgendaException) throw error;
            const conflict = toCalendarTaskVersionConflict(error);
            if (conflict !== null) throw conflict;
            this.logger.error('Failed to save calendar tasks', {
                calendarTaskIds,
                error,
            });
            throw error;
        }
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
