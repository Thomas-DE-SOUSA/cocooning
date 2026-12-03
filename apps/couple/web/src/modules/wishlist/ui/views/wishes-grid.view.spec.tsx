import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { presentWishlistTabs } from '../../presenters/wishlist-query.presenter';
import type { WishCard } from '../../view-models/wish-card.view-model';
import type { WishlistView } from '../../view-models/wishlist-screen.view-model';
import { WishesGridView } from './wishes-grid.view';

const SPORT = {
    wishLabelId: '01936b2e-7c4a-7000-8000-0000000000c2',
    name: 'Sport',
    color: 'MINT',
} as const;

const aCard = (change: Partial<WishCard>): WishCard => ({
    wishId: 'shoes',
    href: '/wishlist/shoes',
    title: 'Baskets de trail',
    price: '120 €',
    desireLevel: 'HIGH',
    hearts: 3,
    tint: 'MINT',
    labelId: SPORT.wishLabelId,
    labelName: 'Sport',
    photoSrc: null,
    isSetAside: false,
    claimedByMe: false,
    edition: null,
    ...change,
});

function renderGrid(
    cards: readonly WishCard[],
    view: WishlistView = 'MINE',
    isFiltered = false,
) {
    const choices: (string | null)[] = [];
    render(
        <WithI18n>
            <WishesGridView
                view={view}
                tabs={presentWishlistTabs(view, 2)}
                labels={[SPORT]}
                labelId={isFiltered ? SPORT.wishLabelId : null}
                cards={cards}
                isFiltered={isFiltered}
                onLabelChange={(labelId) => choices.push(labelId)}
                pressHandlersOf={() => null}
            />
        </WithI18n>,
    );
    return { choices, user: userEvent.setup() };
}

describe('Feature: a grid of wishes (R1, R4, R6, R7, R9)', () => {
    it('marks the list shown and counts what is left to offer', () => {
        renderGrid([aCard({})]);

        expect(
            screen
                .getByRole('link', { name: 'Mes envies' })
                .getAttribute('aria-current'),
        ).toBe('page');
        expect(
            screen
                .getByRole('link', { name: 'À offrir · 2' })
                .getAttribute('href'),
        ).toBe('/wishlist?view=GIFTS');
    });

    it('shows a card with its title, price, level and label, linked to its page', () => {
        renderGrid([aCard({})]);

        const card = screen.getByRole('link', { name: /Baskets de trail/ });
        expect(card.getAttribute('href')).toBe('/wishlist/shoes');
        expect(
            within(card).getByRole('img', { name: 'Coup de cœur' }),
        ).toBeTruthy();
        expect(within(card).getByText('120 €')).toBeTruthy();
        expect(within(card).getByText('Sport')).toBeTruthy();
    });

    it('says « Tu t’en occupes » on a wish of the other that I claimed', () => {
        renderGrid([aCard({ claimedByMe: true })], 'PARTNER');

        expect(screen.getByText("Tu t'en occupes")).toBeTruthy();
    });

    it('greys a wish set aside, without its label', () => {
        renderGrid([aCard({ isSetAside: true, claimedByMe: true })], 'PARTNER');

        expect(screen.getByText('Mis de côté')).toBeTruthy();
        expect(screen.queryByText("Tu t'en occupes")).toBeNull();
        expect(
            screen.queryByText('Sport', { selector: 'span.truncate' }),
        ).toBeNull();
    });

    it('filters by a label, or shows them all', async () => {
        const { choices, user } = renderGrid([aCard({})]);

        await user.click(screen.getByRole('button', { name: 'Sport' }));
        await user.click(screen.getByRole('button', { name: 'Toutes' }));

        expect(choices).toEqual([SPORT.wishLabelId, null]);
        expect(
            screen
                .getByRole('button', { name: 'Toutes' })
                .getAttribute('aria-pressed'),
        ).toBe('true');
    });

    it('draws the label filter as tags, the unchosen ones dashed, apart from the views (decision 0063)', () => {
        renderGrid([aCard({})]);

        expect(
            screen.getByRole('button', { name: 'Toutes' }).className,
        ).toContain('bg-foreground');
        expect(
            screen.getByRole('button', { name: 'Sport' }).className,
        ).toContain('border-dashed');
        expect(
            screen.getByRole('link', { name: 'Mes envies' }).className,
        ).toContain('bg-primary');
    });

    it.each([
        ['MINE', false, /Pas encore d'envie/],
        ['PARTNER', false, /Ton âme sœur n'a pas encore d'envie/],
        ['MINE', true, /Aucune envie avec cette étiquette/],
    ] as const)(
        'says when %s is empty (filtered: %s)',
        (view, isFiltered, text) => {
            renderGrid([], view, isFiltered);

            expect(screen.getByText(text)).toBeTruthy();
        },
    );
});
