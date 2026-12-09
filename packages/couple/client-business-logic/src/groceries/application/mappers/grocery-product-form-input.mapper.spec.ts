import { A_GROCERY_PRODUCT } from '../../../testing/groceries-fixtures';
import {
    toGroceryProductFormInput,
    toNewGroceryProductFormInput,
} from './grocery-product-form-input.mapper';

describe('Feature: a product put in its form (R6, R7)', () => {
    it('opens « Nouveau produit » with the typed text and « Il manque » on', () => {
        expect(toNewGroceryProductFormInput('Lait de coco')).toEqual({
            name: 'Lait de coco',
            aisleId: '',
            missing: true,
        });
    });

    it('puts a product back with the aisle that holds it', () => {
        expect(
            toGroceryProductFormInput(
                A_GROCERY_PRODUCT,
                A_GROCERY_PRODUCT.aisleId,
            ),
        ).toEqual({ name: 'Œufs', aisleId: A_GROCERY_PRODUCT.aisleId });
    });
});
