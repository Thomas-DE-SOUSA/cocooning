import type {
    CalendarEventAudience,
    CalendarEventVisibility,
} from '@cocooning/couple-shared-kernel/enums';
import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { CalendarTaskDetails } from '../value-objects/calendar-task-details';
import type { CalendarTaskId } from '../value-objects/calendar-task-id.vo';
import type {
    CalendarTaskCompletion,
    CalendarTaskCompletionSnapshot,
} from './calendar-task-completion.entity';

export type CalendarTaskProps = {
    readonly id: CalendarTaskId;
    readonly coupleId: string;
    readonly ownerId: string;
    details: CalendarTaskDetails;
    visibility: CalendarEventVisibility;
    // R21: the Paris day of the last reminder, written by the reminder of lot B (decision 0076).
    readonly lastRemindedOn: string | null;
    // By day, the oldest first.
    completions: ReadonlyArray<CalendarTaskCompletion>;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateCalendarTaskInput = {
    readonly coupleId: string;
    readonly ownerId: string;
    readonly details: CalendarTaskDetails;
    readonly visibility: CalendarEventVisibility;
};

export type CalendarTaskSnapshot = {
    readonly id: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly title: string;
    readonly audience: CalendarEventAudience;
    readonly visibility: CalendarEventVisibility;
    readonly intervalDays: number;
    readonly anchorOn: string;
    readonly endsOn: string | null;
    readonly reminderAt: string | null;
    readonly lastRemindedOn: string | null;
    readonly completions: ReadonlyArray<CalendarTaskCompletionSnapshot>;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
