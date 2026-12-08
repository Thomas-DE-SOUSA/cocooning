import { EntityMetadata } from '@cocooning/shared-kernel/domain';
import { CalendarTaskId } from '../value-objects/calendar-task-id.vo';
import { CalendarTaskRecurrence } from '../value-objects/calendar-task-recurrence.vo';
import { CalendarTaskTitle } from '../value-objects/calendar-task-title.vo';
import { CalendarTaskCompletion } from './calendar-task-completion.entity';
import type {
    CalendarTaskProps,
    CalendarTaskSnapshot,
} from './calendar-task.aggregate.type';

// Stored data is read back without validation (domain.md rule 5).
export const calendarTaskPropsFromSnapshot = (
    snapshot: CalendarTaskSnapshot,
): CalendarTaskProps => ({
    id: CalendarTaskId.from(snapshot.id),
    coupleId: snapshot.coupleId,
    ownerId: snapshot.ownerId,
    details: {
        title: CalendarTaskTitle.from(snapshot.title),
        audience: snapshot.audience,
        recurrence: CalendarTaskRecurrence.from({
            intervalDays: snapshot.intervalDays,
            anchorOn: snapshot.anchorOn,
            endsOn: snapshot.endsOn,
        }),
        reminderAt: snapshot.reminderAt,
    },
    visibility: snapshot.visibility,
    lastRemindedOn: snapshot.lastRemindedOn,
    completions: snapshot.completions.map((completion) =>
        CalendarTaskCompletion.fromSnapshot(completion),
    ),
    version: snapshot.version,
    metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
});

export const calendarTaskSnapshotFromProps = ({
    id,
    coupleId,
    ownerId,
    details,
    visibility,
    lastRemindedOn,
    completions,
    version,
    metadata,
}: CalendarTaskProps): CalendarTaskSnapshot => ({
    id: id.getValue(),
    coupleId,
    ownerId,
    title: details.title.value,
    audience: details.audience,
    visibility,
    intervalDays: details.recurrence.intervalDays,
    anchorOn: details.recurrence.anchorOn,
    endsOn: details.recurrence.endsOn,
    reminderAt: details.reminderAt,
    lastRemindedOn,
    completions: completions.map((completion) => completion.toSnapshot()),
    version,
    metadata: metadata.toSnapshot(),
});
