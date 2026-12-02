import type { WishLabelForm } from '@cocooning/couple-client-business-logic/wishlist';
import { Drawer } from '@cocooning/design-system';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { useWishLabelForm } from '../../hooks/use-wish-label-form';
import { WishLabelSheetView } from './wish-label-sheet.view';

function SheetHarness({ events }: { readonly events: string[] }) {
    const form = useWishLabelForm({ name: '', color: 'MINT' });
    return (
        <Drawer open>
            <WishLabelSheetView
                form={form}
                isCreating={false}
                onCancel={() => events.push('cancel')}
                onSubmit={(label: WishLabelForm) =>
                    events.push(`${label.name}:${label.color}`)
                }
            />
        </Drawer>
    );
}

function renderSheet() {
    const events: string[] = [];
    render(
        <WithI18n>
            <SheetHarness events={events} />
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: a new wish label from the wish sheet (R6)', () => {
    it('takes a name and one of the eight colours, and says labels are shared', async () => {
        const { events, user } = renderSheet();

        expect(screen.getAllByRole('radio')).toHaveLength(8);
        expect(screen.getByText(/communes/)).toBeTruthy();
        await user.type(screen.getByLabelText('Nom'), ' Vêtements ');
        await user.click(screen.getByRole('radio', { name: 'Rose' }));
        await user.click(
            screen.getByRole('button', { name: "Créer l'étiquette" }),
        );

        await waitFor(() => expect(events).toEqual(['Vêtements:ROSE']));
    });

    it('shows the error under the name and sends nothing', async () => {
        const { events, user } = renderSheet();

        await user.click(
            screen.getByRole('button', { name: "Créer l'étiquette" }),
        );

        expect(
            await screen.findByText("Donne un nom à l'étiquette."),
        ).toBeTruthy();
        expect(events).toEqual([]);
    });
});
