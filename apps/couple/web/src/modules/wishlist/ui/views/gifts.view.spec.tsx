import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { presentWishlistTabs } from '../../presenters/wishlist-query.presenter';
import type { GiftRow } from '../../view-models/gift-row.view-model';
import { PurchaseBox } from '../components/purchase-box';
import { GiftsView } from './gifts.view';

const aGift = (change: Partial<GiftRow>): GiftRow => ({
    wishId: 'shirt',
    href: '/lists/wishes/shirt',
    title: 'Chemise en lin',
    price: '55 €',
    desireLevel: 'MEDIUM',
    hearts: 2,
    tint: 'ROSE',
    labelId: null,
    labelName: null,
    photoSrc: null,
    isSetAside: false,
    claimedByMe: true,
    edition: null,
    link: 'https://shop.example/chemise',
    size: 'M',
    purchased: false,
    ...change,
});

function renderGifts(gifts: readonly GiftRow[]) {
    const toggled: string[] = [];
    render(
        <WithI18n>
            <GiftsView
                tabs={presentWishlistTabs('GIFTS', 1)}
                summary={{ toBuyCount: 1, boughtCount: 1, totalLeft: '55 €' }}
                gifts={gifts}
                purchaseBoxOf={(gift) =>
                    gift.isSetAside ? null : (
                        <PurchaseBox
                            label="Acheté"
                            isPurchased={gift.purchased}
                            isPending={false}
                            isBusy={false}
                            onToggle={() => toggled.push(gift.wishId)}
                        />
                    )
                }
            />
        </WithI18n>,
    );
    return { toggled, user: userEvent.setup() };
}

describe('Feature: « À offrir » (R8, R10)', () => {
    it('sums up what is left to buy and says nothing of it reaches the other', () => {
        renderGifts([aGift({})]);

        expect(screen.getByText('1 cadeau à acheter')).toBeTruthy();
        expect(screen.getByText('1 déjà acheté')).toBeTruthy();
        expect(
            screen.getByText('55 €', { selector: '.font-display' }),
        ).toBeTruthy();
        expect(
            screen.getByText(
                "Rien de cette liste n'apparaît chez ton âme sœur.",
            ),
        ).toBeTruthy();
    });

    it('links each gift to its page and to its shop', () => {
        renderGifts([aGift({})]);

        expect(
            screen
                .getByRole('link', { name: 'Chemise en lin' })
                .getAttribute('href'),
        ).toBe('/lists/wishes/shirt');
        expect(
            screen
                .getByRole('link', { name: 'Voir sur le site' })
                .getAttribute('href'),
        ).toBe('https://shop.example/chemise');
    });

    it('R8: ticks « Acheté », and shows a gift bought struck through', async () => {
        const { toggled, user } = renderGifts([
            aGift({}),
            aGift({ wishId: 'mat', title: 'Tapis de yoga', purchased: true }),
        ]);

        const boxes = screen.getAllByRole('button', { name: 'Acheté' });
        expect(boxes.map((box) => box.getAttribute('aria-pressed'))).toEqual([
            'false',
            'true',
        ]);
        expect(
            screen.getByRole('link', { name: 'Tapis de yoga' }).className,
        ).toContain('line-through');
        await user.click(boxes[0] ?? document.body);

        expect(toggled).toEqual(['shirt']);
    });

    it('R10: keeps a gift set aside, greyed, with « ne l’achète pas » and no box', () => {
        renderGifts([aGift({ isSetAside: true })]);

        expect(screen.getByText(/ne l'achète pas/)).toBeTruthy();
        expect(screen.queryByRole('button', { name: 'Acheté' })).toBeNull();
    });

    it('says when nothing is claimed yet', () => {
        renderGifts([]);

        expect(screen.getByText(/Rien à offrir pour l'instant/)).toBeTruthy();
    });
});
