import { A_WISH } from '@cocooning/couple-client-business-logic/testing';
import {
    createWishFormSchema,
    toWishFormInput,
} from '@cocooning/couple-client-business-logic/wishlist';
import {
    presentNewWish,
    presentNewWishLabel,
    toWishFormValues,
} from './wish-form.presenter';

const schema = createWishFormSchema((key) => key);

describe('Feature: the values of the wish sheet (R2, R4, R6)', () => {
    it('starts a new wish empty, « Très envie », without a label', () => {
        expect(presentNewWish()).toEqual({
            title: '',
            price: '',
            size: '',
            shoeSize: '',
            color: '',
            link: '',
            note: '',
            desireLevel: 'MEDIUM',
            labelId: null,
        });
    });

    it('sends the validated wish as its fields held it, read the same again by the server', () => {
        const input = toWishFormInput(A_WISH);

        expect(toWishFormValues(schema.parse(input))).toEqual(input);
    });

    it('starts a new label on the first colour the couple does not use', () => {
        expect(
            presentNewWishLabel([
                { wishLabelId: 'a', name: 'Vêtements', color: 'SAGE' },
                { wishLabelId: 'b', name: 'Déco', color: 'ROSE' },
            ]),
        ).toEqual({ name: '', color: 'TERRACOTTA' });
    });
});
