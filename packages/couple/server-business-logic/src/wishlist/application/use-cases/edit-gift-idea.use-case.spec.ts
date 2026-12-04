import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { GiftIdea } from '../../domain/models/gift-idea.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { GiftIdeaTestContext } from '../../__tests__/fixtures/gift-idea-test.context';
import { WATCH_IDEA } from '../../__tests__/fixtures/gift-idea-test.data';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    MILLISECONDS_PER_HOUR,
    NOW,
} from '../../__tests__/fixtures/wishlist-test.data';

const EDITED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: the author edits their gift idea (R14, R16)', () => {
    let ctx: GiftIdeaTestContext;
    let idea: GiftIdea;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
        idea = ctx.givenGiftIdeaOf(
            AS_A,
            {},
            { planned: true, purchased: true },
        );
        ctx.advanceHours(1);
    });
    afterEach(() => WishId.resetForTests());

    const edit = (context: ExecutionContext = AS_A, title = 'Montre') =>
        ctx.editGiftIdeaUseCase().execute(context, {
            ...WATCH_IDEA,
            title,
            giftIdeaId: idea.id.getValue(),
        });

    it('returns the idea with its new details, its states unchanged', async () => {
        await expect(edit()).resolves.toMatchObject({
            giftIdeaId: idea.id.getValue(),
            title: 'Montre',
            priceCents: 24_900,
            desireLevel: WishDesireLevelEnum.HIGH,
            planned: true,
            purchased: true,
            updatedAt: EDITED_AT,
        });
    });

    it('stores it at the next version', async () => {
        await edit();
        expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
            title: 'Montre',
            version: 2,
            metadata: {
                createdAt: NOW.toISOString(),
                updatedAt: EDITED_AT.toISOString(),
            },
        });
        expect(ctx.eventPublisher.published).toEqual([]);
    });

    it('refuses an invalid title and changes nothing', async () => {
        await expect(edit(AS_A, ' ')).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_TITLE_INVALID,
        });
        expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
            version: 1,
        });
    });

    it('refuses a concurrent change with GIFT_IDEA_VERSION_CONFLICT', async () => {
        ctx.giftIdeaRepository.simulateConcurrentSave(idea);
        await expect(edit()).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_VERSION_CONFLICT,
        });
    });

    it.each([
        ['the partner', AS_B],
        ['another couple', AS_STRANGER],
    ])(
        'answers %s GIFT_IDEA_NOT_FOUND, as for an unknown idea (R13)',
        async (_label, context) => {
            await expect(edit(context)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            });
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                title: 'Écharpe en cachemire',
                version: 1,
            });
        },
    );
});
