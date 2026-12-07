import type { OutingForm } from '@cocooning/couple-client-business-logic/outings';
import {
    A_RESTAURANT_OUTING_LABEL,
    AN_OUTING_LABEL_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { Drawer } from '@cocooning/design-system';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { WithI18n } from '@/testing/with-i18n';
import { useOutingForm } from '../../hooks/use-outing-form';
import { presentNewOuting } from '../../presenters/outing-form.presenter';
import { OutingSheetView } from './outing-sheet.view';

type State = { readonly hasCuisine: boolean; readonly canMakePrivate: boolean };

function SheetHarness({
    state,
    events,
}: {
    readonly state: State;
    readonly events: string[];
}) {
    const form = useOutingForm(presentNewOuting('SHARED', {}).formInput);
    const inputRef = useRef<HTMLInputElement>(null);
    return (
        <Drawer open>
            <OutingSheetView
                isEdition={false}
                form={form}
                labels={AN_OUTING_LABEL_LIST.items}
                hasCuisine={state.hasCuisine}
                canMakePrivate={state.canMakePrivate}
                photo={{
                    choice: { kind: 'NONE' },
                    inputRef,
                    onPick: () => events.push('pick'),
                    onFile: () => events.push('file'),
                    onRemove: () => events.push('remove'),
                }}
                isFilling={false}
                isSaving={false}
                onNewLabel={() => events.push('newLabel')}
                onFill={() => events.push('fill')}
                onCancel={() => events.push('cancel')}
                onSubmit={(outing: OutingForm) =>
                    events.push(
                        `submit:${outing.name}:${outing.labelId}:${outing.priceRange}:${outing.fixedPrice}:${outing.visibility}`,
                    )
                }
            />
        </Drawer>
    );
}

function renderSheet(state: Partial<State> = {}) {
    const events: string[] = [];
    render(
        <WithI18n>
            <SheetHarness
                state={{ hasCuisine: false, canMakePrivate: true, ...state }}
                events={events}
            />
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: the « Nouveau date » sheet (R1 to R7)', () => {
    it('R3: asks for a label and a name before anything leaves', async () => {
        const { events, user } = renderSheet();

        await user.click(
            screen.getByRole('button', { name: 'Ajouter aux dates' }),
        );

        expect(await screen.findByText('Choisis une étiquette.')).toBeTruthy();
        expect(screen.getByText('Donne-lui un nom.')).toBeTruthy();
        expect(events).toEqual([]);
    });

    it('R1, R4: sends the label, the name, the range and the fixed price, « Rien que pour moi » when chosen', async () => {
        const { events, user } = renderSheet();

        await user.click(screen.getByRole('radio', { name: 'Restaurant' }));
        await user.type(screen.getByLabelText('Nom'), 'Da Mimmo');
        await user.click(screen.getByRole('radio', { name: '€€' }));
        await user.type(
            screen.getByLabelText('Prix fixe par personne'),
            '12,50',
        );
        await user.click(
            screen.getByRole('radio', { name: 'Rien que pour moi' }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Ajouter aux dates' }),
        );

        await waitFor(() =>
            expect(events).toEqual([
                `submit:Da Mimmo:${A_RESTAURANT_OUTING_LABEL.outingLabelId}:MEDIUM:1250:PRIVATE`,
            ]),
        );
    });

    it('R5: offers the cuisine only for a restaurant', () => {
        renderSheet();
        expect(screen.queryByLabelText('Cuisine')).toBeNull();
    });

    it('R5: offers the cuisine for a restaurant', () => {
        renderSheet({ hasCuisine: true });
        expect(screen.getByLabelText('Cuisine')).toBeTruthy();
    });

    it('R2: keeps « Rien que pour moi » out of reach on a shared date of the other', () => {
        renderSheet({ canMakePrivate: false });

        expect(
            (
                screen.getByRole('radio', {
                    name: 'Rien que pour moi',
                }) as HTMLButtonElement
            ).disabled,
        ).toBe(true);
    });

    it('R6, R7: « Remplir » and « + Nouvelle » reach the container', async () => {
        const { events, user } = renderSheet();

        await user.click(screen.getByRole('button', { name: 'Remplir' }));
        await user.click(screen.getByRole('button', { name: '+ Nouvelle' }));

        expect(events).toEqual(['fill', 'newLabel']);
    });
});
