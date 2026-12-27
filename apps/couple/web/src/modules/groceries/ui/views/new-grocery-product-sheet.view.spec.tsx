import type { NewGroceryProductForm } from '@cocooning/couple-client-business-logic/groceries';
import {
    A_FRESH_GROCERY_AISLE,
    A_HYGIENE_GROCERY_AISLE,
} from '@cocooning/couple-client-business-logic/testing';
import { Drawer, DrawerContent } from '@cocooning/design-system';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { useGroceryAisleForm } from '../../hooks/use-grocery-aisle-form';
import { useNewGroceryProductForm } from '../../hooks/use-new-grocery-product-form';
import type { TakenGroceryProduct } from '../../view-models/grocery-list-screen.view-model';
import { NewGroceryProductSheetView } from './new-grocery-product-sheet.view';

type Harness = {
    readonly created: NewGroceryProductForm[];
    readonly used: string[];
    readonly taken: TakenGroceryProduct | null;
};

function SheetHarness({ created, used, taken }: Harness) {
    const form = useNewGroceryProductForm('Pâtes');
    const aisleForm = useGroceryAisleForm('');
    return (
        <Drawer open>
            <DrawerContent>
                <NewGroceryProductSheetView
                    kind="PARTNER"
                    form={form}
                    aisles={[A_FRESH_GROCERY_AISLE, A_HYGIENE_GROCERY_AISLE]}
                    newAisle={{
                        form: aisleForm,
                        isOpen: false,
                        isPending: false,
                        onOpen: () => {},
                        onCancel: () => {},
                        onCreate: () => {},
                    }}
                    taken={taken}
                    isPending={false}
                    onCancel={() => {}}
                    onCreate={(values) => created.push(values)}
                    onUseTaken={(productId) => used.push(productId)}
                />
            </DrawerContent>
        </Drawer>
    );
}

function renderSheet(taken: TakenGroceryProduct | null = null) {
    const harness = {
        created: [] as NewGroceryProductForm[],
        used: [] as string[],
        taken,
    };
    render(
        <WithI18n>
            <SheetHarness {...harness} />
        </WithI18n>,
    );
    return { ...harness, user: userEvent.setup() };
}

describe('Feature: « Nouveau produit » (R6)', () => {
    it('asks for its aisle, « Il manque chez mon âme sœur » on by default', async () => {
        const { created, user } = renderSheet();

        expect(screen.getByLabelText('Nom')).toHaveProperty('value', 'Pâtes');
        expect(
            screen
                .getByRole('switch', { name: 'Il manque chez mon âme sœur' })
                .getAttribute('aria-checked'),
        ).toBe('true');
        await user.click(screen.getByRole('button', { name: 'Ajouter' }));
        expect(await screen.findByText('Choisis son rayon.')).toBeTruthy();
        await user.click(screen.getByRole('button', { name: 'Hygiène' }));
        await user.click(screen.getByRole('button', { name: 'Ajouter' }));

        await waitFor(() =>
            expect(created).toEqual([
                {
                    name: 'Pâtes',
                    aisleId: A_HYGIENE_GROCERY_AISLE.aisleId,
                    missing: true,
                },
            ]),
        );
    });

    it('offers the product that already has the name', async () => {
        const { used, user } = renderSheet({
            productId: 'p-pates',
            name: 'Pâtes',
        });

        expect(
            screen.getByText('« Pâtes » existe déjà dans vos produits.'),
        ).toBeTruthy();
        await user.click(
            screen.getByRole('button', { name: 'Le marquer « Il manque »' }),
        );

        expect(used).toEqual(['p-pates']);
    });
});
