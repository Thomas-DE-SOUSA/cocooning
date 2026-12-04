import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { CreateGiftIdeaRequestSchema } from './create-gift-idea.request';
import { EditGiftIdeaRequestSchema } from './edit-gift-idea.request';
import { GiftIdeaParamsRequestSchema } from './gift-idea-params.request';
import { MarkGiftIdeaPurchasedRequestSchema } from './mark-gift-idea-purchased.request';

const UUID = '01936b2e-7c4a-7000-8000-0000000000b1';
const SCARF = {
    title: 'Écharpe',
    priceCents: 4_500,
    size: null,
    shoeSize: null,
    color: 'Rouge',
    link: null,
    note: null,
    desireLevel: WishDesireLevelEnum.HIGH,
};

describe.each([
    ['create', CreateGiftIdeaRequestSchema],
    ['edit', EditGiftIdeaRequestSchema],
])('Feature: the gift idea sent to %s (R14)', (_action, schema) => {
    it('accepts the card of a wish', () => {
        expect(schema.parse(SCARF)).toEqual(SCARF);
    });

    it('keeps no label, even when one is sent', () => {
        expect(schema.parse({ ...SCARF, labelId: UUID })).toEqual(SCARF);
    });

    it.each([
        ['an empty title', { title: ' ' }],
        ['a negative price', { priceCents: -1 }],
        ['an unknown level', { desireLevel: 'HUGE' }],
    ])('rejects %s', (_label, change) => {
        expect(schema.safeParse({ ...SCARF, ...change }).success).toBe(false);
    });
});

describe('Feature: the gift idea named in a route', () => {
    it('accepts a UUID', () => {
        expect(GiftIdeaParamsRequestSchema.parse({ giftIdeaId: UUID })).toEqual(
            { giftIdeaId: UUID },
        );
    });

    it.each([['not-a-uuid'], ['']])('rejects %p', (giftIdeaId) => {
        expect(
            GiftIdeaParamsRequestSchema.safeParse({ giftIdeaId }).success,
        ).toBe(false);
    });
});

describe('Feature: the « Acheté » box of a gift idea (R15)', () => {
    it.each([[true], [false]])('accepts %p', (purchased) => {
        expect(MarkGiftIdeaPurchasedRequestSchema.parse({ purchased })).toEqual(
            { purchased },
        );
    });

    it.each([['yes'], [undefined]])('rejects %p', (purchased) => {
        expect(
            MarkGiftIdeaPurchasedRequestSchema.safeParse({ purchased }).success,
        ).toBe(false);
    });
});
