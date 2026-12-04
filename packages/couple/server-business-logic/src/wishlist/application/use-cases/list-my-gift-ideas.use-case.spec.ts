import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { GiftIdeaTestContext } from '../../__tests__/fixtures/gift-idea-test.context';
import { WATCH_IDEA } from '../../__tests__/fixtures/gift-idea-test.data';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
} from '../../__tests__/fixtures/wishlist-test.data';

const { HIGH, MEDIUM, LOW } = WishDesireLevelEnum;
const PLANNED = { planned: true, purchased: false };

describe('Feature: « Mes idées » (R13)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const titlesOf = async (context = AS_A) =>
        (await ctx.listMyGiftIdeasUseCase().execute(context)).map(
            ({ title }) => title,
        );

    it('lists the ideas not planned first, each group by level then the newest first', async () => {
        ctx.givenGiftIdeaOf(
            AS_A,
            { title: 'Prévue', desireLevel: HIGH },
            PLANNED,
        );
        ctx.givenGiftIdeaOf(AS_A, { title: 'Petite', desireLevel: LOW });
        ctx.givenGiftIdeaOf(AS_A, { title: 'Ancienne', desireLevel: MEDIUM });
        ctx.advanceHours(1);
        ctx.givenGiftIdeaOf(AS_A, { title: 'Récente', desireLevel: MEDIUM });
        ctx.givenGiftIdeaOf(AS_A, { title: 'Coup de cœur', desireLevel: HIGH });
        await expect(titlesOf()).resolves.toEqual([
            'Coup de cœur',
            'Récente',
            'Ancienne',
            'Petite',
            'Prévue',
        ]);
    });

    it('lists only the reader’s ideas, never the partner’s nor another couple’s', async () => {
        ctx.givenGiftIdeaOf(AS_B, { title: 'Pour A' });
        ctx.givenGiftIdeaOf(AS_STRANGER, { title: 'Autre couple' });
        ctx.givenGiftIdeaOf(AS_A, { title: 'Pour B' });
        await expect(titlesOf(AS_A)).resolves.toEqual(['Pour B']);
        await expect(titlesOf(AS_B)).resolves.toEqual(['Pour A']);
    });

    it('reads every detail of a stored idea back', async () => {
        ctx.givenGiftIdeaOf(AS_A, WATCH_IDEA);
        await expect(
            ctx.listMyGiftIdeasUseCase().execute(AS_A),
        ).resolves.toMatchObject([
            {
                priceCents: 24_900,
                size: 'S',
                shoeSize: '38',
                color: 'Or',
                link: 'https://boutique.example/montre',
                note: 'Bracelet en cuir',
            },
        ]);
    });
});
