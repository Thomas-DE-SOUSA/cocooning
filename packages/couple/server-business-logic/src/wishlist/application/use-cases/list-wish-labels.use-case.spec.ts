import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    MILLISECONDS_PER_HOUR,
    NOW,
} from '../../__tests__/fixtures/wishlist-test.data';

const LATER = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: list the wish labels of the couple (R6)', () => {
    let ctx: WishlistTestContext;

    beforeEach(() => {
        ctx = new WishlistTestContext();
    });
    afterEach(() => WishId.resetForTests());

    it('gives both partners the same labels, in creation order', async () => {
        const sport = ctx.givenLabelOf(AS_B, 'Sport');
        ctx.advanceHours(1);
        const soiree = ctx.givenLabelOf(AS_A, 'Soirée', LabelColorEnum.ROSE);
        const expected = [
            {
                wishLabelId: sport.id.getValue(),
                name: 'Sport',
                color: LabelColorEnum.SAGE,
                updatedAt: NOW,
            },
            {
                wishLabelId: soiree.id.getValue(),
                name: 'Soirée',
                color: LabelColorEnum.ROSE,
                updatedAt: LATER,
            },
        ];
        await expect(
            ctx.listWishLabelsUseCase().execute(AS_A),
        ).resolves.toEqual(expected);
        await expect(
            ctx.listWishLabelsUseCase().execute(AS_B),
        ).resolves.toEqual(expected);
    });

    it('gives another couple none of them (core.md rule 27)', async () => {
        ctx.givenLabelOf(AS_A);
        await expect(
            ctx.listWishLabelsUseCase().execute(AS_STRANGER),
        ).resolves.toEqual([]);
    });
});
