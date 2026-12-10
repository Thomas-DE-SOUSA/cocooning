import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    WishDesireLevelEnum,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishEditedEvent } from '../../domain/events/wish-edited.event';
import type { Wish } from '../../domain/models/wish.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    MILLISECONDS_PER_HOUR,
    NOW,
    PARTNER_A,
    SNEAKERS,
    idOf,
} from '../../__tests__/fixtures/wishlist-test.data';

const EDITED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: edit a wish (R2, R5)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
        ctx.advanceHours(1);
    });
    afterEach(() => WishId.resetForTests());

    const edit = (context: ExecutionContext, labelId: string | null = null) =>
        ctx.editWishUseCase().execute(context, {
            ...SNEAKERS,
            labelId,
            wishId: wish.id.getValue(),
        });

    const expectUnchanged = () => {
        expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
            title: 'Écharpe en laine',
            version: 1,
        });
        expect(ctx.eventPublisher.published).toEqual([]);
    };

    describe('Scenario: the author edits their wish', () => {
        it('returns the wish with every new detail', async () => {
            await expect(edit(AS_A)).resolves.toEqual({
                wishId: wish.id.getValue(),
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
                updatedAt: EDITED_AT,
            });
        });

        it('stores it at the next version and records one edited event', async () => {
            await edit(AS_A);
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                coupleId: COUPLE_ID,
                title: 'Baskets',
                version: 2,
                metadata: {
                    createdAt: NOW.toISOString(),
                    updatedAt: EDITED_AT.toISOString(),
                    deletedAt: null,
                },
            });
            const expected = {
                eventId: idOf(3),
                eventName: WishEditedEvent.EVENT_NAME,
                aggregateId: wish.id.getValue(),
                context: AS_A,
                data: { title: 'Baskets' },
                occurredAt: EDITED_AT,
            };
            expect(ctx.wishRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });

        it('puts a label of the couple on it', async () => {
            const label = ctx.givenLabelOf(AS_B);
            await expect(
                edit(AS_A, label.id.getValue()),
            ).resolves.toMatchObject({ labelId: label.id.getValue() });
        });
    });

    describe('Scenario: R5, the other partner tries to edit it', () => {
        it('refuses with WISH_RESERVED_TO_OWNER and changes nothing', async () => {
            await expect(edit(AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            });
            expectUnchanged();
        });
    });

    describe('Scenario: a wish the partner cannot reach', () => {
        it('answers not found to another couple', async () => {
            await expect(edit(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
            expectUnchanged();
        });

        it('refuses the label of another couple', async () => {
            const label = ctx.givenLabelOf(AS_STRANGER);
            await expect(edit(AS_A, label.id.getValue())).rejects.toMatchObject(
                {
                    code: WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
                },
            );
            expectUnchanged();
        });
    });

    describe('Scenario: the wish changed since it was read', () => {
        it('refuses the stale write with WISH_VERSION_CONFLICT', async () => {
            const other = (await ctx.wishRepository.findById(
                COUPLE_ID,
                wish.id.getValue(),
            )) as Wish;
            other.setAside(PARTNER_A, null, NOW);
            ctx.wishRepository.simulateConcurrentSave(other);
            await expect(edit(AS_A)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_VERSION_CONFLICT,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });
});
