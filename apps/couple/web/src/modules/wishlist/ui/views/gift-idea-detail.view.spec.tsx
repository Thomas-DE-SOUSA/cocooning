import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import type { GiftIdeaCommand } from '../../view-models/gift-idea-command.view-model';
import type { GiftIdeaDetail } from '../../view-models/gift-idea-page.view-model';
import { GiftIdeaActions } from '../components/gift-idea-actions';
import { GiftIdeaDetailView } from './gift-idea-detail.view';

const anIdea = (planned: boolean): GiftIdeaDetail => ({
    card: {
        giftIdeaId: 'scarf',
        href: '/wishlist/ideas/scarf',
        title: 'Écharpe en cachemire',
        price: '89 €',
        desireLevel: 'MEDIUM',
        hearts: 2,
        tint: 'NEUTRAL',
        labelName: null,
        photoSrc: null,
        isSetAside: false,
        link: 'https://shop.example/echarpe',
        size: null,
        planned,
        purchased: false,
    },
    backHref: '/wishlist?view=IDEAS',
    specs: [
        { spec: 'SHOE_SIZE', value: null },
        { spec: 'SIZE', value: null },
        { spec: 'COLOR', value: 'Rouge' },
    ],
    note: 'Le rouge de son manteau',
    link: { href: 'https://shop.example/echarpe', domain: 'shop.example' },
    edition: { mode: 'CREATE' },
});

type State = {
    readonly planned: boolean;
    readonly pending: GiftIdeaCommand | null;
    readonly isDeletionAsked: boolean;
};

function renderIdea(state: Partial<State>) {
    const { planned = false, pending = null, isDeletionAsked = false } = state;
    const events: string[] = [];
    render(
        <WithI18n>
            <GiftIdeaDetailView
                giftIdea={anIdea(planned)}
                actions={
                    <GiftIdeaActions
                        title="Écharpe en cachemire"
                        planned={planned}
                        pending={pending}
                        isBusy={pending !== null}
                        isDeletionAsked={isDeletionAsked}
                        onPlan={() => events.push('plan')}
                        onUnplan={() => events.push('unplan')}
                        onEdit={() => events.push('edit')}
                        onAskDeletion={() => events.push('askDeletion')}
                        onConfirmDeletion={() => events.push('delete')}
                        onKeep={() => events.push('keep')}
                    />
                }
            />
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: the page of my gift idea (R13 to R16)', () => {
    it('shows the whole idea, its level as an idea says it, and that it stays secret', () => {
        renderIdea({});

        expect(
            screen.getByRole('heading', { name: 'Écharpe en cachemire' }),
        ).toBeTruthy();
        expect(screen.getByRole('img', { name: 'Beaucoup' })).toBeTruthy();
        expect(screen.getByText('Rouge')).toBeTruthy();
        expect(screen.getByText('Le rouge de son manteau')).toBeTruthy();
        expect(
            screen
                .getByRole('link', { name: /Voir sur le site/ })
                .getAttribute('href'),
        ).toBe('https://shop.example/echarpe');
        expect(
            screen.getByText('Une idée à toi, jamais montrée à ton âme sœur.'),
        ).toBeTruthy();
        expect(
            screen
                .getByRole('link', { name: 'Mes idées' })
                .getAttribute('href'),
        ).toBe('/wishlist?view=IDEAS');
    });

    it('R15: puts an idea into « À offrir »', async () => {
        const { events, user } = renderIdea({});

        await user.click(
            screen.getByRole('button', { name: "Je vais l'offrir" }),
        );

        expect(events).toEqual(['plan']);
        expect(screen.queryByText("Tu vas l'offrir")).toBeNull();
    });

    it('R15: takes a planned idea back, marked « Tu vas l’offrir » on its photo', async () => {
        const { events, user } = renderIdea({ planned: true });

        expect(screen.getByText("Tu vas l'offrir")).toBeTruthy();
        await user.click(
            screen.getByRole('button', { name: "Je ne vais plus l'offrir" }),
        );

        expect(events).toEqual(['unplan']);
    });

    it('R16: opens the sheet to edit, and asks to delete', async () => {
        const { events, user } = renderIdea({});

        await user.click(screen.getByRole('button', { name: 'Modifier' }));
        await user.click(screen.getByRole('button', { name: 'Supprimer' }));

        expect(events).toEqual(['edit', 'askDeletion']);
    });

    it('R16: asks once more before deleting the idea', async () => {
        const { events, user } = renderIdea({ isDeletionAsked: true });

        expect(
            screen.getByText('Supprimer « Écharpe en cachemire » ?'),
        ).toBeTruthy();
        await user.click(screen.getByRole('button', { name: 'Garder' }));
        await user.click(screen.getByRole('button', { name: 'Supprimer' }));

        expect(events).toEqual(['keep', 'delete']);
    });

    it('spins only on the running command', () => {
        renderIdea({ pending: 'PLAN' });

        expect(
            screen.getByRole('button', { busy: true }).hasAttribute('disabled'),
        ).toBe(true);
    });
});
