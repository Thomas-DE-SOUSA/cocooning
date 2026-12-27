import { presentGroceryAisles } from '@cocooning/couple-client-business-logic/groceries';
import { A_PARTNER_GROCERY_LIST } from '@cocooning/couple-client-business-logic/testing';
import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { GroceryAislesView } from './grocery-aisles.view';

const NO_HANDLE = {
    onPointerDown: () => {},
    onPointerMove: () => {},
    onPointerUp: () => {},
    onPointerCancel: () => {},
    onKeyDown: () => {},
};

function renderAisles(expandedAisleId: string | null) {
    const events: string[] = [];
    render(
        <WithI18n>
            <GroceryAislesView
                listHref="/lists/groceries/PARTNER"
                aisles={presentGroceryAisles(A_PARTNER_GROCERY_LIST)}
                expandedAisleId={expandedAisleId}
                draggedAisleId={null}
                rowRef={() => null}
                handleProps={() => NO_HANDLE}
                onToggle={(aisleId) => events.push(`toggle ${aisleId}`)}
                onOpenProduct={(_aisle, product) =>
                    events.push(`open ${product.name}`)
                }
                onAddProduct={(aisleId) => events.push(`add ${aisleId}`)}
                onRename={(aisle) => events.push(`rename ${aisle.name}`)}
                onNewAisle={() => events.push('new aisle')}
            />
        </WithI18n>,
    );
    return events;
}

describe('Feature: « Rayons », in the order of the shop (R7, R8)', () => {
    it('lists the aisles with their handle and how many products each holds', () => {
        const events = renderAisles(null);

        expect(screen.getByRole('heading', { name: 'Rayons' })).toBeTruthy();
        expect(
            screen.getByRole('button', { name: /Déplacer « Produits frais »/ }),
        ).toBeTruthy();
        const fresh = screen.getByRole('button', {
            name: 'Ouvrir « Produits frais »',
        });
        expect(fresh.textContent).toContain('3 produits');
        fireEvent.click(fresh);
        fireEvent.click(screen.getByRole('button', { name: 'Nouveau rayon' }));

        expect(events).toEqual([
            `toggle ${A_PARTNER_GROCERY_LIST.aisles[0]?.aisleId}`,
            'new aisle',
        ]);
    });

    it('opens an aisle on its products, « ＋ Produit » and « Renommer »', () => {
        const fresh = A_PARTNER_GROCERY_LIST.aisles[0]?.aisleId ?? '';
        const events = renderAisles(fresh);

        fireEvent.click(screen.getByRole('button', { name: 'Beurre' }));
        fireEvent.click(screen.getByRole('button', { name: 'Produit' }));
        fireEvent.click(screen.getByRole('button', { name: 'Renommer' }));

        expect(events).toEqual([
            'open Beurre',
            `add ${fresh}`,
            'rename Produits frais',
        ]);
        expect(
            screen.getByRole('link', { name: 'OK' }).getAttribute('href'),
        ).toBe('/lists/groceries/PARTNER');
    });
});
