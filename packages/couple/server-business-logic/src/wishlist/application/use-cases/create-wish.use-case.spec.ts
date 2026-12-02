import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    WishDesireLevelEnum,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    WISH_DETAIL_MAX_LENGTH,
    WISH_LINK_MAX_LENGTH,
    WISH_NOTE_MAX_LENGTH,
    WISH_PRICE_MAX_CENTS,
    WISH_TITLE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishCreatedEvent } from '../../domain/events/wish-created.event';
import type { WishDetailsInput } from '../../domain/value-objects/wish-details';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_STRANGER,
    COUPLE_ID,
    FIRST_ID,
    NOW,
    PARTNER_A,
    SCARF,
    SECOND_ID,
    SNEAKERS,
    THIRD_ID,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: add a wish to one’s list (R1, R2)', () => {
    let ctx: WishlistTestContext;

    beforeEach(() => {
        ctx = new WishlistTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const create = (
        details: Partial<WishDetailsInput> = {},
        context: ExecutionContext = AS_A,
    ) => ctx.createWishUseCase().execute(context, { ...SNEAKERS, ...details });

    const expectNothingStored = () => {
        expect(ctx.wishRepository.storedSnapshots).toEqual([]);
        expect(ctx.eventPublisher.published).toEqual([]);
    };

    describe('Scenario: a partner adds a wish with every detail', () => {
        it('returns the wish, available, theirs, claimed by nobody they know of', async () => {
            await expect(create()).resolves.toEqual({
                wishId: FIRST_ID,
                ownerId: PARTNER_A,
                isOwner: true,
                title: 'Baskets',
                priceCents: 12_990,
                size: 'M',
                shoeSize: '39',
                color: 'Blanc',
                link: 'https://boutique.example/baskets',
                note: 'Celles à semelle épaisse',
                desireLevel: WishDesireLevelEnum.HIGH,
                labelId: null,
                status: WishStatusEnum.AVAILABLE,
                claimedByMe: false,
                photoId: null,
                updatedAt: NOW,
            });
        });

        it('stores it in its couple, at version 1', async () => {
            await create();
            expect(ctx.wishRepository.storedSnapshots).toEqual([
                {
                    id: FIRST_ID,
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    title: 'Baskets',
                    priceCents: 12_990,
                    size: 'M',
                    shoeSize: '39',
                    color: 'Blanc',
                    link: 'https://boutique.example/baskets',
                    note: 'Celles à semelle épaisse',
                    desireLevel: WishDesireLevelEnum.HIGH,
                    labelId: null,
                    photo: null,
                    status: WishStatusEnum.AVAILABLE,
                    version: 1,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: NOW.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
        });

        it('persists then publishes one created event, without the couple’s content', async () => {
            await create();
            const expected = {
                eventId: SECOND_ID,
                eventName: WishCreatedEvent.EVENT_NAME,
                aggregateId: FIRST_ID,
                context: AS_A,
                data: { ownerId: PARTNER_A },
                occurredAt: NOW,
            };
            expect(ctx.wishRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
            const published = JSON.stringify(ctx.eventPublisher.published);
            expect(published).not.toContain('Baskets');
            expect(published).not.toContain('boutique');
        });
    });

    describe('Scenario: R2, only the title is required', () => {
        it('trims what was typed and keeps blank details as none', async () => {
            await expect(
                create({
                    ...SCARF,
                    title: '  Écharpe  ',
                    size: '  ',
                    shoeSize: ' 40 ',
                    color: '',
                    link: '  ',
                    note: ' ',
                    priceCents: 0,
                }),
            ).resolves.toMatchObject({
                title: 'Écharpe',
                priceCents: 0,
                size: null,
                shoeSize: '40',
                color: null,
                link: null,
                note: null,
            });
        });

        it('accepts every bound exactly', async () => {
            const link = `https://a.example/${'a'.repeat(WISH_LINK_MAX_LENGTH - 18)}`;
            await expect(
                create({
                    title: 'a'.repeat(WISH_TITLE_MAX_LENGTH),
                    priceCents: WISH_PRICE_MAX_CENTS,
                    color: 'a'.repeat(WISH_DETAIL_MAX_LENGTH),
                    link,
                    note: 'a'.repeat(WISH_NOTE_MAX_LENGTH),
                }),
            ).resolves.toMatchObject({
                priceCents: WISH_PRICE_MAX_CENTS,
                link,
            });
        });

        it('accepts a link over plain http', async () => {
            await expect(
                create({ link: 'http://boutique.example/x' }),
            ).resolves.toMatchObject({ link: 'http://boutique.example/x' });
        });
    });

    describe('Scenario: R2, details that break the rule', () => {
        it.each([
            [
                'an empty title',
                { title: '   ' },
                'WISH_TITLE_INVALID',
                { min: 1, max: WISH_TITLE_MAX_LENGTH },
            ],
            [
                'a title too long',
                { title: 'a'.repeat(WISH_TITLE_MAX_LENGTH + 1) },
                'WISH_TITLE_INVALID',
                { min: 1, max: WISH_TITLE_MAX_LENGTH },
            ],
            [
                'a negative price',
                { priceCents: -1 },
                'WISH_PRICE_INVALID',
                { min: 0, max: WISH_PRICE_MAX_CENTS },
            ],
            [
                'a price in fractions of a cent',
                { priceCents: 1.5 },
                'WISH_PRICE_INVALID',
                { min: 0, max: WISH_PRICE_MAX_CENTS },
            ],
            [
                'a price too high',
                { priceCents: WISH_PRICE_MAX_CENTS + 1 },
                'WISH_PRICE_INVALID',
                { min: 0, max: WISH_PRICE_MAX_CENTS },
            ],
            [
                'a size too long',
                { size: 'a'.repeat(WISH_DETAIL_MAX_LENGTH + 1) },
                'WISH_DETAIL_INVALID',
                { field: 'size', max: WISH_DETAIL_MAX_LENGTH },
            ],
            [
                'a shoe size too long',
                { shoeSize: 'a'.repeat(WISH_DETAIL_MAX_LENGTH + 1) },
                'WISH_DETAIL_INVALID',
                { field: 'shoeSize', max: WISH_DETAIL_MAX_LENGTH },
            ],
            [
                'a colour too long',
                { color: 'a'.repeat(WISH_DETAIL_MAX_LENGTH + 1) },
                'WISH_DETAIL_INVALID',
                { field: 'color', max: WISH_DETAIL_MAX_LENGTH },
            ],
            [
                'a link that is no address',
                { link: 'boutique' },
                'WISH_LINK_INVALID',
                { max: WISH_LINK_MAX_LENGTH },
            ],
            [
                'a link that is not on the web',
                { link: 'ftp://boutique.example/x' },
                'WISH_LINK_INVALID',
                { max: WISH_LINK_MAX_LENGTH },
            ],
            [
                'a link too long',
                {
                    link: `https://a.example/${'a'.repeat(WISH_LINK_MAX_LENGTH)}`,
                },
                'WISH_LINK_INVALID',
                { max: WISH_LINK_MAX_LENGTH },
            ],
            [
                'a note too long',
                { note: 'a'.repeat(WISH_NOTE_MAX_LENGTH + 1) },
                'WISH_NOTE_INVALID',
                { max: WISH_NOTE_MAX_LENGTH },
            ],
        ])(
            'refuses %s and stores nothing',
            async (_label, details, code, context) => {
                await expect(create(details)).rejects.toMatchObject({
                    code,
                    context,
                });
                expectNothingStored();
            },
        );
    });

    describe('Scenario: R6, the label of the wish', () => {
        it('keeps a label of the couple', async () => {
            const label = ctx.givenLabelOf(AS_A);
            await expect(
                create({ labelId: label.id.getValue() }),
            ).resolves.toMatchObject({
                wishId: THIRD_ID,
                labelId: label.id.getValue(),
            });
        });

        it('refuses the label of another couple and stores nothing', async () => {
            const label = ctx.givenLabelOf(AS_STRANGER);
            await expect(
                create({ labelId: label.id.getValue() }),
            ).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
            });
            expectNothingStored();
        });
    });

    describe('Scenario: the in-process publication fails', () => {
        it('keeps the wish and its domain event, and logs one warning', async () => {
            ctx.eventPublisher.failWith(new Error('bus down'));
            await create();
            expect(ctx.wishRepository.storedSnapshots).toHaveLength(1);
            expect(ctx.wishRepository.persistedEvents).toHaveLength(1);
            expect(ctx.logger.entries.map(({ level }) => level)).toEqual([
                'warn',
            ]);
        });
    });
});
