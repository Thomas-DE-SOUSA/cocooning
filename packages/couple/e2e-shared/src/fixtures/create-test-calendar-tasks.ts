import type { PrismaService } from '@cocooning/couple-prisma/nest';

export type TestCalendarTask = {
    readonly calendarTaskId: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly title: string;
    readonly audience: string;
    readonly visibility: string;
    readonly intervalDays: number;
    readonly anchorOn: string;
    readonly createdAt: Date;
};

const atMidnightUtc = (day: string): Date => new Date(`${day}T00:00:00.000Z`);

// Rows written as stored, without the domain nor completions: a spec can seed what the API could never write (an unknown audience).
export async function createTestCalendarTasks(
    prisma: PrismaService,
    tasks: ReadonlyArray<TestCalendarTask>,
): Promise<void> {
    await prisma.includingDeleted.calendarTask.createMany({
        data: tasks.map((task) => ({
            id: task.calendarTaskId,
            coupleId: task.coupleId,
            ownerId: task.ownerId,
            title: task.title,
            audience: task.audience,
            visibility: task.visibility,
            intervalDays: task.intervalDays,
            anchorOn: atMidnightUtc(task.anchorOn),
            version: 1,
            createdAt: task.createdAt,
            updatedAt: task.createdAt,
        })),
    });
}
