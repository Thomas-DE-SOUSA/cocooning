import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import {
    type WishCommand,
    WishCommandEnum,
} from '../../view-models/wish-command.view-model';
import type {
    WishDetail,
    WishRole,
} from '../../view-models/wish-page.view-model';
import { WishDetailView } from './wish-detail.view';

const aWish = (role: WishRole, isSetAside = false): WishDetail => ({
    card: {
        wishId: 'shoes',
        href: '/lists/wishes/shoes',
        title: 'Baskets de trail',
        price: '120 €',
        desireLevel: 'HIGH',
        hearts: 3,
        tint: 'MINT',
        labelId: 'sport',
        labelName: 'Sport',
        photoSrc: null,
        isSetAside,
        claimedByMe: role === 'CLAIMED_BY_ME',
        edition: null,
    },
    role,
    backView: role === 'OWNER' ? 'MINE' : 'PARTNER',
    backHref: '/lists?section=WISHES&view=PARTNER',
    specs: [
        { spec: 'SHOE_SIZE', value: '39' },
        { spec: 'SIZE', value: null },
        { spec: 'COLOR', value: 'Sauge' },
    ],
    note: 'Plutôt le coloris vert sauge',
    link: {
        href: 'https://boutique.example/trail',
        domain: 'boutique.example',
    },
    labels: [],
});

function renderWish(
    role: WishRole,
    pending: WishCommand | null = null,
    isSetAside = false,
) {
    const events: string[] = [];
    render(
        <WithI18n>
            <WishDetailView
                wish={aWish(role, isSetAside)}
                pending={pending}
                isBusy={pending !== null}
                onClaim={() => events.push('claim')}
                onUnclaim={() => events.push('unclaim')}
                ownerActions={<p>Actions de l'autrice</p>}
            />
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: the page of a wish', () => {
    it('R2, R4, R6: shows the whole wish, its details and its shop', () => {
        renderWish('CLAIMABLE');

        expect(
            screen.getByRole('heading', { name: 'Baskets de trail' }),
        ).toBeTruthy();
        expect(screen.getByText('120 €')).toBeTruthy();
        expect(screen.getByText('Sport')).toBeTruthy();
        expect(screen.getByRole('img', { name: 'Coup de cœur' })).toBeTruthy();
        expect(screen.getByText('39')).toBeTruthy();
        expect(screen.getByText('—')).toBeTruthy();
        expect(screen.getByText('Plutôt le coloris vert sauge')).toBeTruthy();
        expect(
            screen
                .getByRole('link', { name: /Voir sur le site/ })
                .getAttribute('href'),
        ).toBe('https://boutique.example/trail');
        expect(
            screen
                .getByRole('link', { name: 'Ses envies' })
                .getAttribute('href'),
        ).toBe('/lists?section=WISHES&view=PARTNER');
    });

    it('R7: claims an available wish of the other, secretly', async () => {
        const { events, user } = renderWish('CLAIMABLE');

        expect(screen.getByText('Ton âme sœur ne le verra pas.')).toBeTruthy();
        await user.click(
            screen.getByRole('button', { name: "Je m'en occupe" }),
        );

        expect(events).toEqual(['claim']);
    });

    it('R7: lets go of a wish I claimed', async () => {
        const { events, user } = renderWish('CLAIMED_BY_ME');

        expect(screen.getByText("Tu t'en occupes")).toBeTruthy();
        await user.click(
            screen.getByRole('button', { name: "Je ne m'en occupe plus" }),
        );

        expect(events).toEqual(['unclaim']);
    });

    it('spins on the claim while it runs', () => {
        renderWish('CLAIMABLE', WishCommandEnum.CLAIM);

        expect(screen.getByLabelText('En cours')).toBeTruthy();
    });

    it('R9: offers nothing on a wish the other set aside', () => {
        renderWish('SET_ASIDE_BY_PARTNER', null, true);

        expect(screen.getByText('Mis de côté')).toBeTruthy();
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('R5: gives the author her actions, never « Je m’en occupe »', () => {
        renderWish('OWNER');

        expect(screen.getByText("Actions de l'autrice")).toBeTruthy();
        expect(
            screen.queryByRole('button', { name: "Je m'en occupe" }),
        ).toBeNull();
    });
});
