import { z } from 'zod';

// R10, decision 0078: what the live stream of a list says; identifiers only, never a name (core.md rule 33).
export const GroceryLiveEventTypeEnum = {
    CHANGED: 'CHANGED',
    PRESENCE: 'PRESENCE',
} as const;

export type GroceryLiveEventType =
    (typeof GroceryLiveEventTypeEnum)[keyof typeof GroceryLiveEventTypeEnum];

// Something changed in the list: a product (its id) or an aisle (null), by a partner. The phone reads the list again.
const GroceryListChangedEventSchema = z.object({
    type: z.literal(GroceryLiveEventTypeEnum.CHANGED),
    productId: z.string().nullable(),
    actorId: z.string(),
});

// Whether the other partner watches the same list now; sent on opening and at each change.
const GroceryListPresenceEventSchema = z.object({
    type: z.literal(GroceryLiveEventTypeEnum.PRESENCE),
    partnerPresent: z.boolean(),
});

export const GroceryLiveEventSchema = z.discriminatedUnion('type', [
    GroceryListChangedEventSchema,
    GroceryListPresenceEventSchema,
]);

export type GroceryLiveEvent = z.infer<typeof GroceryLiveEventSchema>;
