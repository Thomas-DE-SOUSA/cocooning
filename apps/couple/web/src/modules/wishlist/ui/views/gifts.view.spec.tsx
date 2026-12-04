import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { presentWishlistTabs } from '../../presenters/wishlist-query.presenter';
import type { GiftIdeaCard } from '../../view-models/gift-idea-card.view-model';
import type { GiftRow } from '../../view-models/gift-row.view-model';
import { PurchaseBox } from '../components/purchase-box';
import { GiftsView } from './gifts.view';

const aGift = (change: Partial<GiftRow>): GiftRow => ({
    wishId: 'shirt',
    href: '/wishlist/shirt',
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

const anIdea = (change: Partial<GiftIdeaCard>): GiftIdeaCard => ({
    giftIdeaId: 'weekend',
    href: '/wishlist/ideas/weekend',
    title: 'Week-end à la mer',
    price: '320 €',
    desireLevel: 'MEDIUM',
    hearts: 2,
    tint: 'NEUTRAL',
    labelName: null,
    photoSrc: null,
    isSetAside: false,
    link: null,
    size: null,
    planned: true,
    purchased: false,
    ...change,
});

function renderGifts(
    gifts: readonly GiftRow[],
    ideas: readonly GiftIdeaCard[] = [],
) {
    const toggled: string[] = [];
    render(
        <WithI18n>
            <GiftsView
                tabs={presentWishlistTabs('GIFTS', 1)}
                summary={{ toBuyCount: 1, boughtCount: 1, totalLeft: '55 €' }}
                gifts={gifts}
                ideas={ideas}
                ideaPurchaseBoxOf={(idea) => (
                    <PurchaseBox
                        label="Acheté"
                        isPurchased={idea.purchased}
                        isPending={false}
                        isBusy={false}
                        onToggle={() => toggled.push(idea.giftIdeaId)}
                    />
                )}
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
        ).toBe('/wishlist/shirt');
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

    it('says when nothing is claimed nor planned yet', () => {
        renderGifts([]);

        expect(screen.getByText(/Rien à offrir pour l'instant/)).toBeTruthy();
        expect(screen.queryByRole('heading')).toBeNull();
    });

    it('R15: lists my planned ideas under « Mes idées », after « Dans sa liste »', async () => {
        const { toggled, user } = renderGifts([aGift({})], [anIdea({})]);

        expect(
            screen
                .getAllByRole('heading')
                .map((heading) => heading.textContent),
        ).toEqual(['Dans sa liste', 'Mes idées']);
        const ideas = screen.getByRole('region', { name: 'Mes idées' });
        expect(
            within(ideas)
                .getByRole('link', { name: 'Week-end à la mer' })
                .getAttribute('href'),
        ).toBe('/wishlist/ideas/weekend');
        expect(
            within(ideas).getByRole('img', { name: 'Beaucoup' }),
        ).toBeTruthy();
        await user.click(within(ideas).getByRole('button', { name: 'Acheté' }));

        expect(toggled).toEqual(['weekend']);
        expect(screen.queryByText(/Rien à offrir pour l'instant/)).toBeNull();
    });

    it('R15: shows only « Mes idées » when no wish is claimed', () => {
        renderGifts([], [anIdea({})]);

        expect(
            screen
                .getAllByRole('heading')
                .map((heading) => heading.textContent),
        ).toEqual(['Mes idées']);
    });
});
