import type { GiftLine } from './gift-row.view-model';

// R13 to R15: one of my gift ideas, never labelled (decision 0066), so always neutral and never set aside.
export type GiftIdeaCard = GiftLine & {
    readonly giftIdeaId: string;
    readonly planned: boolean;
};
