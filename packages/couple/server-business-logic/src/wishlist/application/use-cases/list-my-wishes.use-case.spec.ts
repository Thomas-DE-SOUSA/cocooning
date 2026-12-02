import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    SNEAKERS,
} from '../../__tests__/fixtures/wishlist-test.data';

const { HIGH, MEDIUM, LOW } = WishDesireLevelEnum;

describe('Feature: « Mes envies » (R1, R4, R7)', () => {
    let ctx: WishlistTestContext;

    beforeEach(() => {
        ctx = new WishlistTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const titlesOf = async (context = AS_A) =>
        (await ctx.listMyWishesUseCase().execute(context)).map(
            ({ title }) => title,
        );

    it('lists the coups de cœur first, then the newest first in each level (R4)', async () => {
        ctx.givenWishOf(AS_A, { title: 'Petite ancienne', desireLevel: LOW });
        ctx.givenWishOf(AS_A, { title: 'Très ancienne', desireLevel: MEDIUM });
        ctx.advanceHours(1);
        ctx.givenWishOf(AS_A, { title: 'Très récente', desireLevel: MEDIUM });
        ctx.givenWishOf(AS_A, { title: 'Coup de cœur', desireLevel: HIGH });
        await expect(titlesOf()).resolves.toEqual([
            'Coup de cœur',
            'Très récente',
            'Très ancienne',
            'Petite ancienne',
        ]);
    });

    it('lists only the reader’s wishes, set aside ones included (R9)', async () => {
        ctx.givenWishOf(AS_B, { title: 'Chez l’autre' });
        ctx.givenSetAsideWishOf(AS_A, { title: 'De côté' });
        ctx.givenWishOf(AS_STRANGER, { title: 'Autre couple' });
        await expect(titlesOf()).resolves.toEqual(['De côté']);
    });

    it('answers the author the same whether the partner claimed a wish or not (R7)', async () => {
        const wish = ctx.givenWishOf(AS_A);
        const before = await ctx.listMyWishesUseCase().execute(AS_A);
        ctx.givenClaimOf(AS_B, wish, true);
        await expect(ctx.listMyWishesUseCase().execute(AS_A)).resolves.toEqual(
            before,
        );
        expect(before).toMatchObject([{ isOwner: true, claimedByMe: false }]);
    });

    it('reads every detail of a stored wish back', async () => {
        ctx.givenWishOf(AS_A, SNEAKERS);
        await expect(
            ctx.listMyWishesUseCase().execute(AS_A),
        ).resolves.toMatchObject([
            {
                priceCents: 12_990,
                size: 'M',
                shoeSize: '39',
                color: 'Blanc',
                link: 'https://boutique.example/baskets',
                note: 'Celles à semelle épaisse',
            },
        ]);
    });
});
