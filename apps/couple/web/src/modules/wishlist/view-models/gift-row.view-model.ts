import type { WishCard, WishCardFace } from './wish-card.view-model';

// A row of « À offrir » (R8, R15): the face of its card, with its shop, its size and « Acheté ».
export type GiftLine = WishCardFace & {
    readonly link: string | null;
    readonly size: string | null;
    readonly purchased: boolean;
};

// A wish of the other that I claimed (R8).
export type GiftRow = WishCard & GiftLine;

// R8: the head of « À offrir », the total already in euros.
export type GiftsSummaryView = {
    readonly toBuyCount: number;
    readonly boughtCount: number;
    readonly totalLeft: string;
};
