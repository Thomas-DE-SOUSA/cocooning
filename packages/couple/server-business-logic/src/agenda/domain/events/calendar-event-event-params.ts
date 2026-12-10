import type { CalendarEventVisibility } from '@cocooning/couple-shared-kernel/enums';
import type {
    DomainEvent,
    DomainEventParams,
    Uuid,
} from '@cocooning/shared-kernel/domain';

// Decision 0081: what the notification of the other partner says (the title, the first day « du samedi 12 ») and what
// decides it (the visibility, R13 of messaging). Never logged (core.md rule 33).
export type CalendarEventFactData = {
    readonly visibility: CalendarEventVisibility;
    readonly title: string;
    readonly day: string;
};

export type CalendarEventEventParams<TData> = {
    readonly coupleId: string;
    readonly userId: string;
    readonly calendarEventId: string;
    readonly occurredAt: Date;
    readonly data: TData;
};

export const toDomainEventParams = <TData>(
    eventName: string,
    {
        coupleId,
        userId,
        calendarEventId,
        occurredAt,
        data,
    }: CalendarEventEventParams<TData>,
): DomainEventParams<TData> => ({
    eventName,
    aggregateId: calendarEventId,
    context: { coupleId, userId },
    data,
    occurredAt,
});

// A fact about the event: edited, shared, made private, deleted.
export type CalendarEventFactClass = new (
    params: CalendarEventEventParams<CalendarEventFactData>,
) => DomainEvent;

export const eventParamsOf = <TData>(
    calendarEvent: { readonly coupleId: string; readonly id: Uuid },
    userId: string,
    occurredAt: Date,
    data: TData,
): CalendarEventEventParams<TData> => ({
    coupleId: calendarEvent.coupleId,
    userId,
    calendarEventId: calendarEvent.id.getValue(),
    occurredAt,
    data,
});
