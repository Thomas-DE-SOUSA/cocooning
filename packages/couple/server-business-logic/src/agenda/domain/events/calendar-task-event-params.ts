import type { DomainEventParams } from '@cocooning/shared-kernel/domain';

export type CalendarTaskEventParams<TData> = {
    readonly coupleId: string;
    readonly userId: string;
    readonly calendarTaskId: string;
    readonly occurredAt: Date;
    readonly data: TData;
};

type CalendarTaskIdentity = {
    readonly id: { getValue(): string };
    readonly coupleId: string;
};

export const calendarTaskEventParamsOf = <TData>(
    { id, coupleId }: CalendarTaskIdentity,
    userId: string,
    occurredAt: Date,
    data: TData,
): CalendarTaskEventParams<TData> => ({
    coupleId,
    userId,
    calendarTaskId: id.getValue(),
    occurredAt,
    data,
});

export const toCalendarTaskDomainEventParams = <TData>(
    eventName: string,
    {
        coupleId,
        userId,
        calendarTaskId,
        occurredAt,
        data,
    }: CalendarTaskEventParams<TData>,
): DomainEventParams<TData> => ({
    eventName,
    aggregateId: calendarTaskId,
    context: { coupleId, userId },
    data,
    occurredAt,
});
