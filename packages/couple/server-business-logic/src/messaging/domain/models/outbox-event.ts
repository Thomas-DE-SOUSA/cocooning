// A row of an outbox as the relay reads it (decision 0021): ids, the name and the data of the event; the aggregate id
// names the thing a notification opens (R17).
export type OutboxEvent = {
    readonly eventId: string;
    readonly coupleId: string;
    readonly userId: string;
    readonly aggregateId: string;
    readonly eventName: string;
    readonly data: unknown;
};
