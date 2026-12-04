// What the screens send on one of my gift ideas (R15, R16).
export const GiftIdeaCommandEnum = {
    PLAN: 'PLAN',
    UNPLAN: 'UNPLAN',
    MARK_PURCHASED: 'MARK_PURCHASED',
    UNMARK_PURCHASED: 'UNMARK_PURCHASED',
    DELETE: 'DELETE',
} as const;

export type GiftIdeaCommand =
    (typeof GiftIdeaCommandEnum)[keyof typeof GiftIdeaCommandEnum];
