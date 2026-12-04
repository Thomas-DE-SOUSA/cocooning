import type { WishForm } from '@cocooning/couple-client-business-logic/wishlist';
import { Drawer } from '@cocooning/design-system';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { WithI18n } from '@/testing/with-i18n';
import { SHEET_KEYS } from '../../data/sheet-keys';
import { useWishForm } from '../../hooks/use-wish-form';
import { presentNewWish } from '../../presenters/wish-form.presenter';
import {
    type CardKind,
    CardKindEnum,
    type WishPhotoChoice,
    WishPhotoChoiceEnum,
} from '../../view-models/wish-sheet.view-model';
import { WishSheetView } from './wish-sheet.view';

const SPORT_ID = '01936b2e-7c4a-7000-8000-0000000000c2';
const LABELS = [
    { wishLabelId: SPORT_ID, name: 'Sport', color: 'MINT' },
] as const;

type State = {
    readonly kind: CardKind;
    readonly isEdition: boolean;
    readonly choice: WishPhotoChoice;
    readonly isSaving: boolean;
};

function SheetHarness({
    state,
    events,
}: {
    readonly state: State;
    readonly events: string[];
}) {
    const form = useWishForm(presentNewWish());
    const inputRef = useRef<HTMLInputElement>(null);
    return (
        <Drawer open>
            <WishSheetView
                keys={SHEET_KEYS[state.kind]}
                isEdition={state.isEdition}
                form={form}
                labelPicker={
                    state.kind === CardKindEnum.WISH
                        ? {
                              labels: LABELS,
                              onNewLabel: () => events.push('newLabel'),
                          }
                        : null
                }
                photo={{
                    choice: state.choice,
                    inputRef,
                    onPick: () => events.push('pick'),
                    onFile: () => events.push('file'),
                    onRemove: () => events.push('removePhoto'),
                }}
                isFilling={false}
                isSaving={state.isSaving}
                onFill={() => events.push('fill')}
                onCancel={() => events.push('cancel')}
                onSubmit={(wish: WishForm) =>
                    events.push(
                        `submit:${wish.title}:${wish.price}:${wish.desireLevel}:${wish.labelId}`,
                    )
                }
            />
        </Drawer>
    );
}

function renderSheet(state: Partial<State>) {
    const events: string[] = [];
    render(
        <WithI18n>
            <SheetHarness
                state={{
                    kind: CardKindEnum.WISH,
                    isEdition: false,
                    choice: { kind: WishPhotoChoiceEnum.NONE },
                    isSaving: false,
                    ...state,
                }}
                events={events}
            />
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: the sheet of a wish (R2 to R6)', () => {
    it('adds a wish with its price, its level and its label', async () => {
        const { events, user } = renderSheet({});

        expect(
            screen.getByRole('dialog', { name: 'Nouvelle envie' }),
        ).toBeTruthy();
        await user.type(screen.getByLabelText('Titre'), 'Baskets de trail');
        await user.type(screen.getByLabelText('Prix'), '120');
        await user.click(screen.getByRole('radio', { name: /Coup de cœur/ }));
        await user.click(screen.getByRole('radio', { name: /Sport/ }));
        await user.click(
            screen.getByRole('button', { name: 'Ajouter à mes envies' }),
        );

        await waitFor(() =>
            expect(events).toEqual([
                `submit:Baskets de trail:12000:HIGH:${SPORT_ID}`,
            ]),
        );
    });

    it('keeps the save button full width in a footer, out of the scrolling fields (decision 0063)', () => {
        renderSheet({});

        const save = screen.getByRole('button', {
            name: 'Ajouter à mes envies',
        });
        expect(save.className).toContain('w-full');
        expect(save.closest('.overflow-y-auto')).toBeNull();
        expect(
            screen.getByLabelText('Titre').closest('.overflow-y-auto'),
        ).not.toBeNull();
    });

    it('shows the errors under their fields and sends nothing', async () => {
        const { events, user } = renderSheet({});

        await user.type(screen.getByLabelText('Prix'), 'douze');
        await user.click(
            screen.getByRole('button', { name: 'Ajouter à mes envies' }),
        );

        expect(
            await screen.findByText("Donne un titre à l'envie."),
        ).toBeTruthy();
        expect(
            screen.getByText('Un prix en euros, par exemple 12 ou 12,50.'),
        ).toBeTruthy();
        expect(events).toEqual([]);
    });

    it('R3: fills from the link, opens the photo picker and a new label', async () => {
        const { events, user } = renderSheet({});

        await user.click(screen.getByRole('button', { name: 'Remplir' }));
        await user.click(
            screen.getByRole('button', { name: /Ajouter une photo/ }),
        );
        await user.click(screen.getByRole('button', { name: '+ Nouvelle' }));
        await user.click(screen.getByRole('button', { name: 'Annuler' }));

        expect(events).toEqual(['fill', 'pick', 'newLabel', 'cancel']);
    });

    it('R3: says the image found on the page will be kept, and lets it go', async () => {
        const { events, user } = renderSheet({
            choice: {
                kind: WishPhotoChoiceEnum.LINK,
                imageUrl: 'https://shop.example/a.jpg',
            },
        });

        expect(screen.getByText(/Photo trouvée sur la page/)).toBeTruthy();
        await user.click(screen.getByRole('button', { name: 'Retirer' }));

        expect(events).toEqual(['removePhoto']);
    });

    it('R5: saves an edited wish, spinning while it runs', () => {
        renderSheet({ isEdition: true, isSaving: true });

        expect(
            screen.getByRole('dialog', { name: "Modifier l'envie" }),
        ).toBeTruthy();
        expect(screen.getByLabelText('Enregistrement en cours')).toBeTruthy();
    });
});

describe('Feature: the same sheet for my gift idea (R14)', () => {
    it('adds an idea worded as an idea, without labels', async () => {
        const { events, user } = renderSheet({ kind: CardKindEnum.GIFT_IDEA });

        expect(
            screen.getByRole('dialog', { name: 'Nouvelle idée' }),
        ).toBeTruthy();
        expect(screen.getByText('Elle me plaît…')).toBeTruthy();
        expect(screen.queryByRole('button', { name: '+ Nouvelle' })).toBeNull();
        await user.type(screen.getByLabelText('Titre'), 'Écharpe');
        await user.click(screen.getByRole('radio', { name: /Beaucoup/ }));
        await user.click(screen.getByRole('radio', { name: /Un peu/ }));
        await user.click(
            screen.getByRole('button', { name: 'Ajouter à mes idées' }),
        );

        await waitFor(() =>
            expect(events).toEqual(['submit:Écharpe:null:LOW:null']),
        );
    });

    it('edits my idea', () => {
        renderSheet({ kind: CardKindEnum.GIFT_IDEA, isEdition: true });

        expect(
            screen.getByRole('dialog', { name: "Modifier l'idée" }),
        ).toBeTruthy();
        expect(
            screen.getByRole('button', { name: 'Enregistrer' }),
        ).toBeTruthy();
    });
});
