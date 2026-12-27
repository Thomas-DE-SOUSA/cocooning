import { suggestGroceryProducts } from '@cocooning/couple-client-business-logic/groceries';
import { A_PARTNER_GROCERY_LIST } from '@cocooning/couple-client-business-logic/testing';
import { Drawer, DrawerContent } from '@cocooning/design-system';
import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { WithI18n } from '@/testing/with-i18n';
import { AddGrocerySheetView } from './add-grocery-sheet.view';

function renderSheet(text: string) {
    const events: string[] = [];
    render(
        <WithI18n>
            <Drawer open>
                <DrawerContent>
                    <AddGrocerySheetView
                        text={text}
                        suggestions={suggestGroceryProducts(
                            A_PARTNER_GROCERY_LIST,
                            text,
                        )}
                        inputRef={createRef<HTMLInputElement>()}
                        onTextChange={(typed) => events.push(`type ${typed}`)}
                        onMarkMissing={(productId) =>
                            events.push(`missing ${productId}`)
                        }
                        onNewProduct={(name) => events.push(`new ${name}`)}
                        onClose={() => events.push('close')}
                    />
                </DrawerContent>
            </Drawer>
        </WithI18n>,
    );
    return events;
}

describe('Feature: adding a product by typing its name (R6)', () => {
    it('offers « Il manque » for a product we have, and says one is already to buy', () => {
        const events = renderSheet('l');

        expect(screen.getByText("Hygiène · on l'a")).toBeTruthy();
        expect(
            screen.getByText('Produits frais · déjà à acheter'),
        ).toBeTruthy();
        expect(screen.getAllByText('Dans la liste').length).toBeGreaterThan(0);
        fireEvent.click(
            screen.getAllByRole('button', {
                name: 'Il manque',
            })[0] as HTMLElement,
        );

        expect(events).toEqual(['missing p-gel']);
    });

    it('offers a new product for a name nobody has', () => {
        const events = renderSheet('Pâtes');

        fireEvent.click(
            screen.getByRole('button', { name: /Nouveau produit « Pâtes »/ }),
        );
        fireEvent.change(screen.getByLabelText('Produit'), {
            target: { value: 'Riz' },
        });

        expect(events).toEqual(['new Pâtes', 'type Riz']);
    });
});
