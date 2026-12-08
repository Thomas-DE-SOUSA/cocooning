import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { AgendaException } from '../../../domain/exceptions/agenda.exception';
import { CalendarTask } from '../../../domain/models/calendar-task.aggregate';
import type { CalendarTaskSnapshot } from '../../../domain/models/calendar-task.aggregate.type';
import { CalendarTaskRepository } from '../../../domain/ports/calendar-task.repository';

const FIRST_VERSION = 1;

const isVisibleTo =
    (coupleId: string, userId: string) =>
    (snapshot: CalendarTaskSnapshot): boolean =>
        snapshot.coupleId === coupleId &&
        snapshot.metadata.deletedAt === null &&
        (snapshot.visibility === CalendarEventVisibilityEnum.SHARED ||
            snapshot.ownerId === userId);

const isReminderCandidate =
    (day: string, time: string) =>
    ({ metadata, reminderAt, lastRemindedOn }: CalendarTaskSnapshot): boolean =>
        metadata.deletedAt === null &&
        reminderAt !== null &&
        reminderAt <= time &&
        (lastRemindedOn === null || lastRemindedOn < day);

const byCreation = (
    left: CalendarTaskSnapshot,
    right: CalendarTaskSnapshot,
): number =>
    left.metadata.createdAt.localeCompare(right.metadata.createdAt) ||
    left.id.localeCompare(right.id);

// Mimics the adapter: optimistic version, outbox, visibility filtered as the query does (R20), completions rewritten whole.
export class CalendarTaskInMemoryRepository extends CalendarTaskRepository {
    private snapshots: ReadonlyMap<string, CalendarTaskSnapshot> = new Map();
    private outbox: ReadonlyArray<DomainEvent> = [];
    private concurrentSave: CalendarTask | null = null;

    get persistedEvents(): ReadonlyArray<DomainEvent> {
        return this.outbox;
    }

    get storedSnapshots(): ReadonlyArray<CalendarTaskSnapshot> {
        return [...this.snapshots.values()];
    }

    seed(calendarTask: CalendarTask): void {
        this.store(calendarTask.toSnapshot());
    }

    simulateConcurrentSave(calendarTask: CalendarTask): void {
        this.concurrentSave = calendarTask;
    }

    override save(calendarTask: CalendarTask): Promise<void> {
        return Promise.resolve().then(() => this.write(calendarTask));
    }

    override findVisibleById(
        coupleId: string,
        userId: string,
        calendarTaskId: string,
    ): Promise<CalendarTask | null> {
        const found = this.storedSnapshots
            .filter(isVisibleTo(coupleId, userId))
            .find(({ id }) => id === calendarTaskId);
        return Promise.resolve(
            found === undefined ? null : this.rebuild(found),
        );
    }

    override findVisible(
        coupleId: string,
        userId: string,
    ): Promise<ReadonlyArray<CalendarTask>> {
        return Promise.resolve(
            this.storedSnapshots
                .filter(isVisibleTo(coupleId, userId))
                .sort(byCreation)
                .map((snapshot) => this.rebuild(snapshot)),
        );
    }

    // Every couple, as the query reads them: live, reminder hour reached, not yet sent that day.
    override findWithReminderDue(
        day: string,
        time: string,
    ): Promise<ReadonlyArray<CalendarTask>> {
        return Promise.resolve(
            this.storedSnapshots
                .filter(isReminderCandidate(day, time))
                .sort(byCreation)
                .map((snapshot) => this.rebuild(snapshot)),
        );
    }

    override saveReminders(
        calendarTasks: ReadonlyArray<CalendarTask>,
    ): Promise<void> {
        return Promise.resolve().then(() => {
            calendarTasks.forEach((calendarTask) => this.write(calendarTask));
        });
    }

    private write(calendarTask: CalendarTask): void {
        const concurrent = this.concurrentSave;
        this.concurrentSave = null;
        if (concurrent !== null) this.store(concurrent.toSnapshot());
        this.store(calendarTask.toSnapshot());
        this.outbox = [...this.outbox, ...calendarTask.getDomainEvents()];
    }

    private rebuild(snapshot: CalendarTaskSnapshot): CalendarTask {
        return CalendarTask.fromSnapshot(structuredClone(snapshot));
    }

    private store(snapshot: CalendarTaskSnapshot): void {
        const stored = this.snapshots.get(snapshot.id) ?? null;
        if (stored !== null && stored.version !== snapshot.version) {
            throw new AgendaException({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_VERSION_CONFLICT,
                message: 'In-memory CALENDAR_TASK_VERSION_CONFLICT',
            });
        }
        const version = stored === null ? FIRST_VERSION : stored.version + 1;
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone({ ...snapshot, version })],
        ]);
    }
}
