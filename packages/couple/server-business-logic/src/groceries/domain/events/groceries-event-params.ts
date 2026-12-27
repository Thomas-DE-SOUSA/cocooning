import type { DomainEventParams, Uuid } from '@cocooning/shared-kernel/domain';

// The params of every event of the context: a product, an aisle, or the order of the aisles of a couple.
export type GroceriesEventParams<TData> = {
    readonly coupleId: string;
    readonly userId: string;
    readonly aggregateId: string;
    readonly occurredAt: Date;
    readonly data: TData;
};

export const toGroceriesDomainEventParams = <TData>(
    eventName: string,
    {
        coupleId,
        userId,
        aggregateId,
        occurredAt,
        data,
    }: GroceriesEventParams<TData>,
): DomainEventParams<TData> => ({
    eventName,
    aggregateId,
    context: { coupleId, userId },
    data,
    occurredAt,
});

export const groceriesEventParamsOf = <TData>(
    aggregate: { readonly coupleId: string; readonly id: Uuid },
    userId: string,
    occurredAt: Date,
    data: TData,
): GroceriesEventParams<TData> => ({
    coupleId: aggregate.coupleId,
    userId,
    aggregateId: aggregate.id.getValue(),
    occurredAt,
    data,
});

// Decision 0081: the name of the product or the aisle, which the notification of the other partner shows (R16 of
// messaging); never logged (core.md rule 33).
export type GroceryFactData = {
    readonly title: string;
};

// R13 of messaging, decision 0087: only whether the new product is missing in the home of the other partner, the one
// told; one's own home is never told.
export type GroceryProductCreatedData = GroceryFactData & {
    readonly missingAtHome: boolean;
};
