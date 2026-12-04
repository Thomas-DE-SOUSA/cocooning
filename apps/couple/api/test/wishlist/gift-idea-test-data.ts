import {
    type GiftIdeaResponse,
    GiftIdeaResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import type { TestResponse } from '../shared/app/test-client';
import { NOW } from './wishlist-test-data';

export const UNKNOWN_GIFT_IDEA_ID = '01936b2e-7c4a-7000-8000-0000000000fe';

export type GiftIdeaBody = {
    readonly title: string;
    readonly priceCents: number | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly desireLevel: string;
};

// An idea with every detail: the body most specs send.
export const WATCH: GiftIdeaBody = {
    title: 'Montre',
    priceCents: 24_900,
    size: 'S',
    shoeSize: '38',
    color: 'Or',
    link: 'https://boutique.example/montre',
    note: 'Bracelet en cuir',
    desireLevel: 'HIGH',
};

// An idea with its title only.
export const BOOK: GiftIdeaBody = {
    title: 'Livre de cuisine',
    priceCents: null,
    size: null,
    shoeSize: null,
    color: null,
    link: null,
    note: null,
    desireLevel: 'MEDIUM',
};

export const giftIdeaOf = (response: TestResponse): GiftIdeaResponse =>
    GiftIdeaResponseSchema.parse(response.body);

// The body of an idea, as created from WATCH at NOW and never changed since.
export const watchIdea = (giftIdeaId: string) => ({
    giftIdeaId,
    ...WATCH,
    planned: false,
    purchased: false,
    photoId: null,
    updatedAt: NOW.toISOString(),
});

export const giftIdeaNotFound = {
    status: 404,
    body: {
        status: 404,
        code: 'GIFT_IDEA_NOT_FOUND',
        message: 'Gift idea not found',
        context: null,
    },
};
