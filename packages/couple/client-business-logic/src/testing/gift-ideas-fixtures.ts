import type {
    GiftIdeaListResponse,
    GiftIdeaResponse,
} from '@cocooning/couple-contract/wishlist';
import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';

export const A_GIFT_IDEA: GiftIdeaResponse = {
    giftIdeaId: '01936b2e-7c4a-7000-8000-0000000000c1',
    title: 'Écharpe en cachemire',
    priceCents: 8900,
    size: null,
    shoeSize: null,
    color: 'Rouge',
    link: 'https://shop.example/echarpe',
    note: null,
    desireLevel: WishDesireLevelEnum.HIGH,
    planned: false,
    purchased: false,
    photoId: '01936b2e-7c4a-7000-8000-0000000000e2',
    updatedAt: '2026-12-04T09:00:00.000Z',
};

export const A_PLANNED_GIFT_IDEA: GiftIdeaResponse = {
    ...A_GIFT_IDEA,
    giftIdeaId: '01936b2e-7c4a-7000-8000-0000000000c2',
    title: 'Week-end à la mer',
    priceCents: 32000,
    color: null,
    link: null,
    desireLevel: WishDesireLevelEnum.MEDIUM,
    planned: true,
    photoId: null,
};

export const A_GIFT_IDEA_LIST: GiftIdeaListResponse = {
    items: [A_GIFT_IDEA, A_PLANNED_GIFT_IDEA],
};
