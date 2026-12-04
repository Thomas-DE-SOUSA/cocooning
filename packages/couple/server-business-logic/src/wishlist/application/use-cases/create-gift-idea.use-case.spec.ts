import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    WISH_PRICE_MAX_CENTS,
    WISH_TITLE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import type { GiftIdeaDetailsInput } from '../../domain/value-objects/gift-idea-details';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { GiftIdeaTestContext } from '../../__tests__/fixtures/gift-idea-test.context';
import {
    SCARF_IDEA,
    WATCH_IDEA,
} from '../../__tests__/fixtures/gift-idea-test.data';
import {
    AS_A,
    COUPLE_ID,
    FIRST_ID,
    NOW,
    PARTNER_A,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: keep a gift idea for the partner (R13, R14)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const create = (details: Partial<GiftIdeaDetailsInput> = {}) =>
        ctx
            .createGiftIdeaUseCase()
            .execute(AS_A, { ...WATCH_IDEA, ...details });

    describe('Scenario: a partner keeps an idea with every detail', () => {
        it('returns the idea, not planned, not purchased, without photo', async () => {
            await expect(create()).resolves.toEqual({
                giftIdeaId: FIRST_ID,
                title: 'Montre',
                priceCents: 24_900,
                size: 'S',
                shoeSize: '38',
                color: 'Or',
                link: 'https://boutique.example/montre',
                note: 'Bracelet en cuir',
                desireLevel: WishDesireLevelEnum.HIGH,
                planned: false,
                purchased: false,
                photoId: null,
                updatedAt: NOW,
            });
        });

        it('stores it in its couple, for its author, at version 1', async () => {
            await create();
            expect(ctx.giftIdeaRepository.storedSnapshots).toEqual([
                {
                    id: FIRST_ID,
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    title: 'Montre',
                    priceCents: 24_900,
                    size: 'S',
                    shoeSize: '38',
                    color: 'Or',
                    link: 'https://boutique.example/montre',
                    note: 'Bracelet en cuir',
                    desireLevel: WishDesireLevelEnum.HIGH,
                    photo: null,
                    planned: false,
                    purchased: false,
                    version: 1,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: NOW.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
        });

        it('publishes nothing, so no notification can betray it (decision 0067)', async () => {
            await create();
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });

    describe('Scenario: R14, only the title is required', () => {
        it('trims what was typed and keeps blank details as none', async () => {
            await expect(
                create({ ...SCARF_IDEA, title: '  Écharpe  ', color: ' ' }),
            ).resolves.toMatchObject({
                title: 'Écharpe',
                priceCents: null,
                color: null,
                link: null,
                note: null,
            });
        });
    });

    describe('Scenario: R14, the bounds of a wish', () => {
        it.each([
            [
                'an empty title',
                { title: ' ' },
                WishlistExceptionCodeEnum.WISH_TITLE_INVALID,
            ],
            [
                'a title too long',
                { title: 'a'.repeat(WISH_TITLE_MAX_LENGTH + 1) },
                WishlistExceptionCodeEnum.WISH_TITLE_INVALID,
            ],
            [
                'a price too high',
                { priceCents: WISH_PRICE_MAX_CENTS + 1 },
                WishlistExceptionCodeEnum.WISH_PRICE_INVALID,
            ],
            [
                'a link that is not a web address',
                { link: 'ftp://boutique.example' },
                WishlistExceptionCodeEnum.WISH_LINK_INVALID,
            ],
        ])('refuses %s and stores nothing', async (_label, change, code) => {
            await expect(create(change)).rejects.toMatchObject({ code });
            expect(ctx.giftIdeaRepository.storedSnapshots).toEqual([]);
        });
    });
});
