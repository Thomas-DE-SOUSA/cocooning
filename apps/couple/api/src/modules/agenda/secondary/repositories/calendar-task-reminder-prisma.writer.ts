import type { PrismaService } from '@cocooning/couple-prisma/nest';
import type {
    CalendarTask,
    CalendarTaskSnapshot,
} from '@cocooning/couple-server-business-logic/agenda';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { toAgendaEventRows } from '../mappers';
import { calendarTaskVersionConflict } from './calendar-task-version-conflict';

type Transaction = PrismaService['current'];

// One statement for every reminded task (core.md rule 9), each filtered by its couple and the version read;
// the reminder is the app's: only the day of the reminder and the version change, never updated_at.
const updateReminded = (
    tx: Transaction,
    snapshots: ReadonlyArray<CalendarTaskSnapshot>,
): Promise<number> => tx.$executeRaw`
    UPDATE "agenda_task" AS stored
    SET "last_reminded_on" = changed.last_reminded_on, "version" = stored."version" + 1
    FROM unnest(
        ${snapshots.map(({ coupleId }) => coupleId)}::uuid[],
        ${snapshots.map(({ id }) => id)}::uuid[],
        ${snapshots.map(({ version }) => version)}::int[],
        ${snapshots.map(({ lastRemindedOn }) => lastRemindedOn)}::date[]
    ) AS changed(couple_id, id, version, last_reminded_on)
    WHERE stored."couple_id" = changed.couple_id AND stored."id" = changed.id
        AND stored."version" = changed.version AND stored."deleted_at" IS NULL`;

// The outbox rows of several tasks: one read of their last versions, one write (decision 0021).
async function appendAgendaEventsOfAll(
    tx: Transaction,
    events: ReadonlyArray<DomainEvent>,
): Promise<void> {
    const lasts = await tx.agendaEvent.groupBy({
        by: ['aggregateId'],
        where: {
            aggregateId: { in: [...new Set(events.map((e) => e.aggregateId))] },
        },
        _max: { version: true },
    });
    const lastVersions = new Map(
        lasts.map(({ aggregateId, _max }) => [aggregateId, _max.version ?? 0]),
    );
    const eventsOf = (aggregateId: string) =>
        events.filter((event) => event.aggregateId === aggregateId);
    await tx.agendaEvent.createMany({
        data: [...new Set(events.map((e) => e.aggregateId))].flatMap((id) =>
            toAgendaEventRows(eventsOf(id), lastVersions.get(id) ?? 0),
        ),
    });
}

// R21: the reminded tasks and their events in the open transaction; a task changed or deleted since the read cancels the run.
export async function writeCalendarTaskReminders(
    tx: Transaction,
    calendarTasks: ReadonlyArray<CalendarTask>,
): Promise<void> {
    const snapshots = calendarTasks.map((task) => task.toSnapshot());
    const events = calendarTasks.flatMap((task) => task.getDomainEvents());
    const updated = await updateReminded(tx, snapshots);
    if (updated !== snapshots.length) throw calendarTaskVersionConflict();
    await appendAgendaEventsOfAll(tx, events);
}
