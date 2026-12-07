import {
    A_PLACE_SUGGESTION,
    AN_OUTING_LABEL_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { toPlaceFormFields } from '@cocooning/couple-client-business-logic/outings';
import {
    presentNewOuting,
    presentNewOutingLabel,
    toOutingFormValues,
} from './outing-form.presenter';

describe('Feature: the starting values of the sheets (R1, R7, R9)', () => {
    it('R1, R9: starts a date from « Mes dates » private, filled by the place chosen', () => {
        const target = presentNewOuting(
            'PRIVATE',
            toPlaceFormFields(A_PLACE_SUGGESTION),
        );

        expect(target).toMatchObject({
            mode: 'CREATE',
            formInput: {
                name: A_PLACE_SUGGESTION.name,
                latitude: A_PLACE_SUGGESTION.latitude,
                visibility: 'PRIVATE',
                labelId: '',
            },
        });
    });

    it('writes a validated date back as its fields hold it, the price in euros', () => {
        expect(
            toOutingFormValues({
                labelId: 'l',
                name: 'Da Mimmo',
                address: null,
                countryCode: null,
                latitude: null,
                longitude: null,
                priceRange: null,
                fixedPrice: 1250,
                cuisine: null,
                link: null,
                note: 'Le soir',
                visibility: 'SHARED',
            }),
        ).toMatchObject({
            address: '',
            fixedPrice: '12,50',
            cuisine: '',
            note: 'Le soir',
        });
    });

    it('R7: starts a new label on the first colour the couple does not use', () => {
        expect(presentNewOutingLabel(AN_OUTING_LABEL_LIST.items)).toEqual({
            name: '',
            color: 'SAGE',
        });
    });
});
