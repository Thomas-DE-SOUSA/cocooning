import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import { FakeUuidV7GeneratorProvider } from '@cocooning/shared-kernel/testing';
import { WATCH_IDEA } from '../../__tests__/fixtures/gift-idea-test.data';
import {
    COUPLE_ID,
    MILLISECONDS_PER_HOUR,
    NOW,
    PARTNER_A,
} from '../../__tests__/fixtures/wishlist-test.data';
import { createGiftIdeaDetails } from '../value-objects/gift-idea-details';
import { GiftIdeaId } from '../value-objects/gift-idea-id.vo';
import { GiftIdea } from './gift-idea.aggregate';

const LATER = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: the states of a gift idea (R15)', () => {
    let idea: GiftIdea;

    beforeEach(() => {
        GiftIdeaId.configure(new FakeUuidV7GeneratorProvider());
        idea = GiftIdea.create(
            {
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                details: createGiftIdeaDetails(WATCH_IDEA),
            },
            NOW,
        );
    });
    afterEach(() => GiftIdeaId.resetForTests());

    const statesOf = (giftIdea: GiftIdea) => {
        const { planned, purchased } = giftIdea.toSnapshot();
        return { planned, purchased };
    };

    it('goes from idea to planned, purchased, then back to a plain idea', () => {
        idea.plan(NOW);
        idea.markPurchased(true, NOW);
        expect(statesOf(idea)).toEqual({ planned: true, purchased: true });
        idea.unplan(LATER);
        expect(statesOf(idea)).toEqual({ planned: false, purchased: false });
        expect(idea.updatedAt).toEqual(LATER);
    });

    it('refuses to plan a planned idea', () => {
        idea.plan(NOW);
        expect(() => idea.plan(NOW)).toThrow(
            expect.objectContaining({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
            }),
        );
    });

    it.each([
        ['unplan', (giftIdea: GiftIdea) => giftIdea.unplan(NOW)],
        [
            'mark purchased',
            (giftIdea: GiftIdea) => giftIdea.markPurchased(false, NOW),
        ],
    ])('refuses to %s an idea not planned', (_label, act) => {
        expect(() => act(idea)).toThrow(
            expect.objectContaining({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
            }),
        );
    });

    it('records no domain event (decision 0067)', () => {
        idea.plan(NOW);
        idea.replacePhoto(InstantPhotoContentTypeEnum.JPEG, NOW);
        idea.delete(LATER);
        expect(idea.getDomainEvents()).toEqual([]);
    });

    it('reads its snapshot back unchanged', () => {
        idea.replacePhoto(InstantPhotoContentTypeEnum.WEBP, NOW);
        expect(GiftIdea.fromSnapshot(idea.toSnapshot()).toSnapshot()).toEqual(
            idea.toSnapshot(),
        );
    });
});
