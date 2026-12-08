import type { Prisma } from '@cocooning/couple-prisma/client';
import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import {
    AgendaException,
    type CalendarTaskSnapshot,
} from '@cocooning/couple-server-business-logic/agenda';
import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { parseEnum } from '@cocooning/shared-kernel/utils';
import { fromDayColumn, toDayColumn } from './calendar-day-column';
import type { CalendarTaskRow } from './calendar-task-prisma.payload';

const toEnumValue = <TEnum extends Record<string, string>>(
    raw: string,
    enumObject: TEnum,
    label: string,
): TEnum[keyof TEnum] => {
    try {
        return parseEnum(raw, enumObject, label);
    } catch {
        throw new AgendaException({
            code: AgendaExceptionCodeEnum.CALENDAR_TASK_DATA_CORRUPTED,
            message: `Unknown ${label}`,
        });
    }
};

const toOptionalDay = (column: Date | null): string | null =>
    column === null ? null : fromDayColumn(column);

const toOptionalDayColumn = (day: string | null): Date | null =>
    day === null ? null : toDayColumn(day);

export function toCalendarTaskSnapshot(
    raw: CalendarTaskRow,
): CalendarTaskSnapshot {
    return {
        id: raw.id,
        coupleId: raw.coupleId,
        ownerId: raw.ownerId,
        title: raw.title,
        audience: toEnumValue(
            raw.audience,
            CalendarEventAudienceEnum,
            'CalendarEventAudience',
        ),
        visibility: toEnumValue(
            raw.visibility,
            CalendarEventVisibilityEnum,
            'CalendarEventVisibility',
        ),
        intervalDays: raw.intervalDays,
        anchorOn: fromDayColumn(raw.anchorOn),
        endsOn: toOptionalDay(raw.endsOn),
        reminderAt: raw.reminderAt,
        lastRemindedOn: toOptionalDay(raw.lastRemindedOn),
        completions: raw.completions.map((completion) => ({
            scheduledOn: fromDayColumn(completion.scheduledOn),
            doneOn: fromDayColumn(completion.doneOn),
            doneBy: completion.doneBy,
            recordedAt: completion.recordedAt.toISOString(),
        })),
        version: raw.version,
        metadata: {
            createdAt: raw.createdAt.toISOString(),
            updatedAt: raw.updatedAt.toISOString(),
            deletedAt:
                raw.deletedAt === null ? null : raw.deletedAt.toISOString(),
        },
    };
}

// The columns an update may change: never the id, the couple, the author, the creation date or the version.
export function toCalendarTaskState(snapshot: CalendarTaskSnapshot) {
    const { metadata } = snapshot;
    return {
        title: snapshot.title,
        audience: snapshot.audience,
        visibility: snapshot.visibility,
        intervalDays: snapshot.intervalDays,
        anchorOn: toDayColumn(snapshot.anchorOn),
        endsOn: toOptionalDayColumn(snapshot.endsOn),
        reminderAt: snapshot.reminderAt,
        lastRemindedOn: toOptionalDayColumn(snapshot.lastRemindedOn),
        updatedAt: new Date(metadata.updatedAt),
        deletedAt:
            metadata.deletedAt === null ? null : new Date(metadata.deletedAt),
    } satisfies Prisma.CalendarTaskUpdateManyMutationInput;
}

export function toCalendarTaskCompletionRows(
    snapshot: CalendarTaskSnapshot,
): Prisma.CalendarTaskCompletionCreateManyInput[] {
    return snapshot.completions.map((completion) => ({
        coupleId: snapshot.coupleId,
        taskId: snapshot.id,
        scheduledOn: toDayColumn(completion.scheduledOn),
        doneOn: toDayColumn(completion.doneOn),
        doneBy: completion.doneBy,
        recordedAt: new Date(completion.recordedAt),
    }));
}
