import type { WishCard } from './wish-card.view-model';

// A wish of the other that I claimed (R8), with what « À offrir » adds to its card.
export type GiftRow = WishCard & {
    readonly link: string | null;
    readonly size: string | null;
    readonly purchased: boolean;
};

// R8: the head of « À offrir », the total already in euros.
export type GiftsSummaryView = {
    readonly toBuyCount: number;
    readonly boughtCount: number;
    readonly totalLeft: string;
};
