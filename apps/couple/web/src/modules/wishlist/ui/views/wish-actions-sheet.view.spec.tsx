import { Drawer } from '@cocooning/design-system';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import {
    type WishCommand,
    WishCommandEnum,
} from '../../view-models/wish-command.view-model';
import type { WishCard } from '../../view-models/wish-card.view-model';
import { WishOwnerActions } from '../components/wish-owner-actions';
import { WishActionsSheetView } from './wish-actions-sheet.view';

const A_LAMP: WishCard = {
    wishId: 'lamp',
    href: '/lists/wishes/lamp',
    title: 'Lampe de chevet',
    price: '64 €',
    desireLevel: 'MEDIUM',
    hearts: 2,
    tint: 'OCHRE',
    labelId: null,
    labelName: null,
    photoSrc: null,
    isSetAside: false,
    claimedByMe: false,
    edition: null,
};

type State = {
    readonly isSetAside: boolean;
    readonly isDeletionAsked: boolean;
    readonly pending: WishCommand | null;
};

function renderSheet(state: Partial<State>) {
    const events: string[] = [];
    const full: State = {
        isSetAside: false,
        isDeletionAsked: false,
        pending: null,
        ...state,
    };
    render(
        <WithI18n>
            <Drawer open>
                <WishActionsSheetView
                    card={{ ...A_LAMP, isSetAside: full.isSetAside }}
                    actions={
                        <WishOwnerActions
                            title={A_LAMP.title}
                            isSetAside={full.isSetAside}
                            pending={full.pending}
                            isBusy={full.pending !== null}
                            isDeletionAsked={full.isDeletionAsked}
                            onSetAside={() => events.push('setAside')}
                            onRestore={() => events.push('restore')}
                            onEdit={() => events.push('edit')}
                            onAskDeletion={() => events.push('askDeletion')}
                            onConfirmDeletion={() =>
                                events.push('confirmDeletion')
                            }
                            onKeep={() => events.push('keep')}
                        />
                    }
                />
            </Drawer>
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: the actions of my wish (R5, R9, R11, R12, decision 0062)', () => {
    it('R9: sets an available wish aside, edits it or asks to delete it', async () => {
        const { events, user } = renderSheet({});

        expect(
            screen.getByRole('dialog', { name: 'Lampe de chevet' }),
        ).toBeTruthy();
        expect(screen.getByText(/Je compte me l'offrir/)).toBeTruthy();
        await user.click(
            screen.getByRole('button', { name: /Mettre de côté/ }),
        );
        await user.click(screen.getByRole('button', { name: 'Modifier' }));
        await user.click(screen.getByRole('button', { name: 'Supprimer' }));

        expect(events).toEqual(['setAside', 'edit', 'askDeletion']);
    });

    it('R11: puts a wish set aside back among my wishes', async () => {
        const { events, user } = renderSheet({ isSetAside: true });

        expect(
            screen.queryByRole('button', { name: /Mettre de côté/ }),
        ).toBeNull();
        expect(screen.getByText(/sans rien recréer/)).toBeTruthy();
        await user.click(
            screen.getByRole('button', { name: /Remettre dans mes envies/ }),
        );

        expect(events).toEqual(['restore']);
    });

    it('R12: asks once more before deleting, and keeps it on « Garder »', async () => {
        const { events, user } = renderSheet({ isDeletionAsked: true });

        expect(
            screen.getByText('Supprimer « Lampe de chevet » ?'),
        ).toBeTruthy();
        await user.click(screen.getByRole('button', { name: 'Supprimer' }));
        await user.click(screen.getByRole('button', { name: 'Garder' }));

        expect(events).toEqual(['confirmDeletion', 'keep']);
    });

    it('spins on the command that runs and waits on the others', () => {
        renderSheet({ pending: WishCommandEnum.SET_ASIDE });

        expect(screen.getByLabelText('Mettre de côté')).toBeTruthy();
        expect(
            (
                screen.getByRole('button', {
                    name: 'Modifier',
                }) as HTMLButtonElement
            ).disabled,
        ).toBe(true);
    });
});
