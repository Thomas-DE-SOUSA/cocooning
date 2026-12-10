import type { NoteVisibility } from '@cocooning/couple-shared-kernel/enums';
import type { DomainEventParams } from '@cocooning/shared-kernel/domain';

// Decision 0081: the title the notification of the other partner shows, and the visibility after the gesture that
// decides it (R13 of messaging). Never logged (core.md rule 33).
export type NoteFactData = {
    readonly visibility: NoteVisibility;
    readonly title: string;
};

export type NoteEventParams<TData> = {
    readonly coupleId: string;
    readonly userId: string;
    readonly noteId: string;
    readonly occurredAt: Date;
    readonly data: TData;
};

export const toDomainEventParams = <TData>(
    eventName: string,
    { coupleId, userId, noteId, occurredAt, data }: NoteEventParams<TData>,
): DomainEventParams<TData> => ({
    eventName,
    aggregateId: noteId,
    context: { coupleId, userId },
    data,
    occurredAt,
});
