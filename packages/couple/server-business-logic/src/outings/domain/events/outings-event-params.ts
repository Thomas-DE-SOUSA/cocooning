import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import type { DomainEventParams, Uuid } from '@cocooning/shared-kernel/domain';

// The params of every event of the context: a date or a date label.
export type OutingsEventParams<TData> = {
    readonly coupleId: string;
    readonly userId: string;
    readonly aggregateId: string;
    readonly occurredAt: Date;
    readonly data: TData;
};

export const toOutingsDomainEventParams = <TData>(
    eventName: string,
    {
        coupleId,
        userId,
        aggregateId,
        occurredAt,
        data,
    }: OutingsEventParams<TData>,
): DomainEventParams<TData> => ({
    eventName,
    aggregateId,
    context: { coupleId, userId },
    data,
    occurredAt,
});

export const outingsEventParamsOf = <TData>(
    aggregate: { readonly coupleId: string; readonly id: Uuid },
    userId: string,
    occurredAt: Date,
    data: TData,
): OutingsEventParams<TData> => ({
    coupleId: aggregate.coupleId,
    userId,
    aggregateId: aggregate.id.getValue(),
    occurredAt,
    data,
});

// Decision 0081: every fact of a date says its name, which the notification of the other partner shows, and its
// visibility after the gesture, which decides it (R13 of messaging). Never logged (core.md rule 33).
export type OutingFactData = {
    readonly visibility: OutingVisibility;
    readonly title: string;
};

// The memory a date fact is about, by its identifier only: its day and word belong to the couple (core.md rule 33).
export type OutingMemoryFactData = OutingFactData & {
    readonly outingMemoryId: string;
};

// The photo added to the date itself (outingMemoryId null) or to one of its memories.
export type OutingPhotoAddedData = OutingFactData & {
    readonly outingMemoryId: string | null;
};
