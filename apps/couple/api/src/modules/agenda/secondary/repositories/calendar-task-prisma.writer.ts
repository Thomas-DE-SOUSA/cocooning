import type { PrismaService } from '@cocooning/couple-prisma/nest';
import type { CalendarTaskSnapshot } from '@cocooning/couple-server-business-logic/agenda';
import { toCalendarTaskCompletionRows, toCalendarTaskState } from '../mappers';
import { calendarTaskVersionConflict } from './calendar-task-version-conflict';

type Transaction = PrismaService['current'];

const FIRST_VERSION = 1;

// Create or update is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
async function writeCalendarTaskRow(
    tx: Transaction,
    snapshot: CalendarTaskSnapshot,
): Promise<void> {
    const stored = await tx.calendarTask.findFirst({
        where: { coupleId: snapshot.coupleId, id: snapshot.id },
        select: { version: true },
    });
    if (stored === null) {
        await tx.calendarTask.create({
            data: {
                id: snapshot.id,
                coupleId: snapshot.coupleId,
                ownerId: snapshot.ownerId,
                createdAt: new Date(snapshot.metadata.createdAt),
                version: FIRST_VERSION,
                ...toCalendarTaskState(snapshot),
            },
        });
        return;
    }
    const { count } = await tx.calendarTask.updateMany({
        where: {
            coupleId: snapshot.coupleId,
            id: snapshot.id,
            version: snapshot.version,
        },
        data: { ...toCalendarTaskState(snapshot), version: { increment: 1 } },
    });
    if (count === 0) throw calendarTaskVersionConflict();
}

// The task, then its completions rewritten whole (adapters.md rule 13).
export async function writeCalendarTask(
    tx: Transaction,
    snapshot: CalendarTaskSnapshot,
): Promise<void> {
    await writeCalendarTaskRow(tx, snapshot);
    await tx.calendarTaskCompletion.deleteMany({
        where: { coupleId: snapshot.coupleId, taskId: snapshot.id },
    });
    await tx.calendarTaskCompletion.createMany({
        data: toCalendarTaskCompletionRows(snapshot),
    });
}
