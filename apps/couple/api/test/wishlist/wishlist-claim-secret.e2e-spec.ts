import { WishlistTestApp } from './wishlist-test-app';
import {
    PARTNER_A,
    PARTNER_B,
    SCARF,
    type WishBody,
} from './wishlist-test-data';

// R7, decision 0061: every read the author can make answers the same whether the partner claimed the wish or not.
describe('Feature: the author never learns of « Je m’en occupe » (R7)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    const everyAuthorRead = async (wishId: string) => ({
        mine: await wishlist.listMine(PARTNER_A),
        partner: await wishlist.listPartner(PARTNER_A),
        claims: await wishlist.listClaims(PARTNER_A),
        wish: await wishlist.get(PARTNER_A, wishId),
        labels: await wishlist.listLabels(PARTNER_A),
    });

    it('answers every author read the same before and after the partner claims and buys', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.createdId(PARTNER_B, SCARF);
        const before = await everyAuthorRead(wishId);
        await wishlist.claim(PARTNER_B, wishId);
        expect(await everyAuthorRead(wishId)).toEqual(before);
        await wishlist.markPurchased(PARTNER_B, wishId, true);
        expect(await everyAuthorRead(wishId)).toEqual(before);
    });

    it('answers the author’s actions on a claimed wish exactly as on an unclaimed one', async () => {
        const body: WishBody = { ...SCARF, title: 'Même titre' };
        const claimed = await wishlist.createdId(PARTNER_A, body);
        const unclaimed = await wishlist.createdId(PARTNER_A, body);
        await wishlist.claim(PARTNER_B, claimed);
        const withoutId = (response: { status: number; body: unknown }) => ({
            ...response,
            body: { ...(response.body as object), wishId: null },
        });
        const actions = [
            (id: string) => wishlist.setAside(PARTNER_A, id),
            (id: string) => wishlist.restore(PARTNER_A, id),
            (id: string) => wishlist.edit(PARTNER_A, id, body),
            (id: string) => wishlist.claim(PARTNER_A, id),
            (id: string) => wishlist.unclaim(PARTNER_A, id),
            (id: string) => wishlist.markPurchased(PARTNER_A, id, true),
        ];
        // In sequence on purpose: each action needs the state the previous one left.
        const answers = await actions.reduce<
            Promise<ReadonlyArray<[unknown, unknown]>>
        >(async (previous, act) => {
            const done = await previous;
            const onClaimed = withoutId(await act(claimed));
            const onUnclaimed = withoutId(await act(unclaimed));
            return [...done, [onClaimed, onUnclaimed]];
        }, Promise.resolve([]));
        answers.forEach(([onClaimed, onUnclaimed]) =>
            expect(onClaimed).toEqual(onUnclaimed),
        );
        expect(await wishlist.delete(PARTNER_A, claimed)).toEqual(
            await wishlist.delete(PARTNER_A, unclaimed),
        );
    });

    it('shows the author nothing of a claim after they set the claimed wish aside', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        await wishlist.setAside(PARTNER_A, wishId);
        const mine = await wishlist.listMine(PARTNER_A);
        expect(mine.body).toMatchObject({
            items: [{ wishId, status: 'SET_ASIDE', claimedByMe: false }],
        });
        expect(JSON.stringify(mine.body)).not.toMatch(
            /claimed"\s*:\s*true|purchased|wishClaimId|claimedBy"/,
        );
        expect((await wishlist.listClaims(PARTNER_A)).body).toEqual({
            items: [],
        });
    });
});
