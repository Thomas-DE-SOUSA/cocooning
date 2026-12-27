import { Drawer, DrawerContent } from '@cocooning/design-system';
import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { GroceryProductActionsSheetView } from './grocery-product-actions-sheet.view';

function renderActions(isDeletionAsked: boolean) {
    const events: string[] = [];
    render(
        <WithI18n>
            <Drawer open>
                <DrawerContent>
                    <GroceryProductActionsSheetView
                        name="Lait"
                        isDeleting={false}
                        isBusy={false}
                        isDeletionAsked={isDeletionAsked}
                        onEdit={() => events.push('edit')}
                        onAskDeletion={() => events.push('ask')}
                        onConfirmDeletion={() => events.push('confirm')}
                        onKeep={() => events.push('keep')}
                    />
                </DrawerContent>
            </Drawer>
        </WithI18n>,
    );
    return events;
}

describe('Feature: the actions of a product held down on the list (R7, decision 0085)', () => {
    it('names the product and offers to edit it or to delete it', () => {
        const events = renderActions(false);

        expect(screen.getByRole('heading', { name: 'Lait' })).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Modifier' }));
        fireEvent.click(
            screen.getByRole('button', { name: 'Supprimer le produit' }),
        );

        expect(events).toEqual(['edit', 'ask']);
    });

    it('says where the product disappears before deleting it from the three lists', () => {
        const events = renderActions(true);

        expect(
            screen.getByText(
                'Il disparaît de « Chez nous » et de vos deux « Chez moi ».',
            ),
        ).toBeTruthy();
        fireEvent.click(
            screen.getByRole('button', { name: 'Supprimer des trois listes' }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Garder' }));

        expect(events).toEqual(['confirm', 'keep']);
    });
});
