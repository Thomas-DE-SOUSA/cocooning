import type { CalendarEventVisibility } from '@cocooning/couple-shared-kernel/enums';
import {
    AggregateRoot,
    type DomainEventBase,
    EntityMetadata,
} from '@cocooning/shared-kernel/domain';
import { CalendarTaskCheckedEvent } from '../events/calendar-task-checked.event';
import { CalendarTaskCreatedEvent } from '../events/calendar-task-created.event';
import { CalendarTaskDeletedEvent } from '../events/calendar-task-deleted.event';
import { CalendarTaskEditedEvent } from '../events/calendar-task-edited.event';
import {
    type CalendarTaskEventParams,
    type CalendarTaskFactData,
    calendarTaskEventParamsOf,
} from '../events/calendar-task-event-params';
import { CalendarTaskUncheckedEvent } from '../events/calendar-task-unchecked.event';
import { CalendarTaskAccessValidator } from '../services/calendar-task-access.validator';
import type { CalendarTaskCheck } from '../services/calendar-task-completion.validator';
import {
    isReminderDue,
    parisMomentOf,
    reminderDueEventOf,
} from '../services/calendar-task-reminder';
import type { CalendarTaskDetails } from '../value-objects/calendar-task-details';
import { CalendarTaskId } from '../value-objects/calendar-task-id.vo';
import {
    hasCompletionOn,
    recordCompletion,
    withoutCompletionOn,
} from './calendar-task-completions';
import { calendarTaskFactOf } from './calendar-task-fact';
import {
    calendarTaskPropsFromSnapshot,
    calendarTaskSnapshotFromProps,
} from './calendar-task.aggregate.snapshot';
import type {
    CalendarTaskProps,
    CalendarTaskSnapshot,
    CreateCalendarTaskInput,
} from './calendar-task.aggregate.type';

type CalendarTaskFactClass = new (
    params: CalendarTaskEventParams<CalendarTaskFactData>,
) => DomainEventBase<CalendarTaskFactData>;

const INITIAL_VERSION = 1;

export class CalendarTask extends AggregateRoot {
    private constructor(private readonly props: CalendarTaskProps) {
        super();
    }

    // R15, R20: the author owns the task; one kept "rien que pour moi" is done by its author.
    static create(input: CreateCalendarTaskInput, now: Date): CalendarTask {
        const { ownerId, visibility, details } = input;
        CalendarTaskAccessValidator.ensureAudienceFits(
            visibility,
            details.audience,
        );
        const task = new CalendarTask({
            ...input,
            id: CalendarTaskId.generate(),
            lastRemindedOn: null,
            completions: [],
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
        const params = calendarTaskEventParamsOf(task.props, ownerId, now, {
            ownerId,
            ...calendarTaskFactOf(task.props, task.anchorOn),
        });
        task.addDomainEvent(new CalendarTaskCreatedEvent(params));
        return task;
    }

    static fromSnapshot(snapshot: CalendarTaskSnapshot): CalendarTask {
        return new CalendarTask(calendarTaskPropsFromSnapshot(snapshot));
    }

    // R19: the new values hold for the occurrences to come; the completions stay. R20: only the author changes the visibility.
    edit(
        userId: string,
        details: CalendarTaskDetails,
        visibility: CalendarEventVisibility,
        now: Date,
    ): void {
        const { ownerId } = this.props;
        CalendarTaskAccessValidator.ensureVisibilityChangeAllowed(
            ownerId,
            userId,
            this.props.visibility,
            visibility,
        );
        CalendarTaskAccessValidator.ensureAudienceFits(
            visibility,
            details.audience,
        );
        this.props.details = details;
        this.props.visibility = visibility;
        this.touch(CalendarTaskEditedEvent, userId, now, this.anchorOn);
    }

    // R19: whoever sees the task deletes it, softly, for both partners.
    delete(userId: string, now: Date): void {
        this.props.metadata = this.props.metadata.recordDeletion(now);
        this.record(CalendarTaskDeletedEvent, userId, now, this.anchorOn);
    }

    // R17, R18: an occurrence already checked stays as it is; a real catch-up (done today, after the day) restarts the series today.
    check(userId: string, check: CalendarTaskCheck, now: Date): void {
        if (hasCompletionOn(this.props.completions, check.scheduledOn)) return;
        const { details, completions } = recordCompletion(
            this.props,
            userId,
            check,
            now,
        );
        this.props.details = details;
        this.props.completions = completions;
        this.touch(CalendarTaskCheckedEvent, userId, now, check.doneOn);
    }

    // R17: unchecking an occurrence never moves the series back; an occurrence not checked stays as it is.
    uncheck(userId: string, scheduledOn: string, now: Date): void {
        if (!hasCompletionOn(this.props.completions, scheduledOn)) return;
        this.props.completions = withoutCompletionOn(
            this.props.completions,
            scheduledOn,
        );
        this.touch(CalendarTaskUncheckedEvent, userId, now, scheduledOn);
    }

    // R21: at most one reminder a day; the reminder is the app's, not a change of the couple: updatedAt stays.
    remind(now: Date): void {
        const { completions, details, lastRemindedOn } = this.props;
        const moment = parisMomentOf(now);
        const state = { ...details, lastRemindedOn, completions };
        if (!isReminderDue(state, moment)) return;
        this.props.lastRemindedOn = moment.day;
        this.addDomainEvent(reminderDueEventOf(this.props, now));
    }

    get id(): CalendarTaskId {
        return this.props.id;
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): CalendarTaskSnapshot {
        return calendarTaskSnapshotFromProps(this.props);
    }

    private get anchorOn(): string {
        return this.props.details.recurrence.anchorOn;
    }

    private touch(
        Event: CalendarTaskFactClass,
        userId: string,
        now: Date,
        day: string,
    ): void {
        this.props.metadata = this.props.metadata.recordUpdate(now);
        this.record(Event, userId, now, day);
    }

    private record(
        Event: CalendarTaskFactClass,
        userId: string,
        now: Date,
        day: string,
    ): void {
        const fact = calendarTaskFactOf(this.props, day);
        this.addDomainEvent(
            new Event(calendarTaskEventParamsOf(this.props, userId, now, fact)),
        );
    }
}
