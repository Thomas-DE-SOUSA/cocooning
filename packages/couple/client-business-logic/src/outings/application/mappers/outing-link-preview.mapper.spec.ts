import { AN_OUTING_LINK_PREVIEW } from '../../../testing/outing-places-fixtures';
import type { OutingFormInput } from '../schemas/outing-form.zod';
import { mergeOutingLinkPreview } from './outing-link-preview.mapper';

const AN_EMPTY_FORM: OutingFormInput = {
    labelId: 'label-1',
    name: '',
    address: ' ',
    priceRange: null,
    fixedPrice: '',
    cuisine: '',
    link: 'https://damimmo.example',
    note: '',
};

describe('Feature: « Remplir » fills the date form (R6)', () => {
    it('fills the name, the address with its country and the price range left empty, and keeps the image aside', () => {
        expect(
            mergeOutingLinkPreview(AN_EMPTY_FORM, AN_OUTING_LINK_PREVIEW),
        ).toEqual({
            form: {
                ...AN_EMPTY_FORM,
                name: 'Da Mimmo',
                address: '39 boulevard de Magenta, 75010 Paris',
                countryCode: 'FR',
                priceRange: 'MEDIUM',
            },
            imageUrl: 'https://damimmo.example/salle.jpg',
        });
    });

    it('never overwrites what the partner already typed', () => {
        const typed: OutingFormInput = {
            ...AN_EMPTY_FORM,
            name: 'Chez Mimmo',
            address: '39 bd de Magenta',
            countryCode: null,
            priceRange: 'LOW',
        };
        expect(
            mergeOutingLinkPreview(typed, AN_OUTING_LINK_PREVIEW).form,
        ).toEqual(typed);
    });

    it('leaves empty what the page does not give', () => {
        const nothing = {
            name: null,
            imageUrl: null,
            address: null,
            countryCode: null,
            priceRange: null,
        };
        expect(mergeOutingLinkPreview(AN_EMPTY_FORM, nothing)).toEqual({
            form: { ...AN_EMPTY_FORM, countryCode: null },
            imageUrl: null,
        });
    });
});
