import type { DomainEventParams, Uuid } from '@cocooning/shared-kernel/domain';

// The params of every event of the context: a wish, a claim or a wish label.
export type WishlistEventParams<TData> = {
    readonly coupleId: string;
    readonly userId: string;
    readonly aggregateId: string;
    readonly occurredAt: Date;
    readonly data: TData;
};

export const toWishlistDomainEventParams = <TData>(
    eventName: string,
    {
        coupleId,
        userId,
        aggregateId,
        occurredAt,
        data,
    }: WishlistEventParams<TData>,
): DomainEventParams<TData> => ({
    eventName,
    aggregateId,
    context: { coupleId, userId },
    data,
    occurredAt,
});

// Decision 0081: the title the notification of the other partner shows; never logged (core.md rule 33).
export type WishFactData = {
    readonly title: string;
};

// R10 to R12: whether the partner had claimed the wish, read by the relay of messaging; never sent to the author.
export type WishClaimNoticeData = WishFactData & {
    readonly claimedByPartner: boolean;
};

export const wishlistEventParamsOf = <TData>(
    aggregate: { readonly coupleId: string; readonly id: Uuid },
    userId: string,
    occurredAt: Date,
    data: TData,
): WishlistEventParams<TData> => ({
    coupleId: aggregate.coupleId,
    userId,
    aggregateId: aggregate.id.getValue(),
    occurredAt,
    data,
});
