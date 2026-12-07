import {
    A_DONE_OUTING,
    A_PRIVATE_OUTING,
    AN_OUTING,
} from '../../../testing/outings-fixtures';
import { createOutingFormSchema } from '../schemas/outing-form.zod';
import {
    toOutingFormInput,
    toOutingMemoryFormInput,
} from './outing-form-input.mapper';
import { toCreateOutingRequest } from './outing-request.mapper';

const schema = createOutingFormSchema((key) => key);

describe('Feature: a date written back in its form for an edit (R3)', () => {
    it('writes the fixed price in euros and an absent detail as an empty input', () => {
        expect(toOutingFormInput(A_PRIVATE_OUTING)).toEqual({
            labelId: A_PRIVATE_OUTING.labelId,
            name: 'Musée de l’Orangerie',
            address: 'Jardin des Tuileries, 75001 Paris',
            countryCode: null,
            latitude: null,
            longitude: null,
            priceRange: 'LOW',
            fixedPrice: '12,50',
            cuisine: '',
            link: '',
            note: '',
            visibility: 'PRIVATE',
        });
    });

    it.each([AN_OUTING, A_PRIVATE_OUTING])(
        'gives back the same date once validated ($name)',
        (outing) => {
            const form = schema.parse(toOutingFormInput(outing));
            expect(toCreateOutingRequest(form, 'RESTAURANT')).toEqual({
                labelId: outing.labelId,
                name: outing.name,
                address: outing.address,
                countryCode: outing.countryCode,
                latitude: outing.latitude,
                longitude: outing.longitude,
                priceRange: outing.priceRange,
                fixedPriceCents: outing.fixedPriceCents,
                cuisine: outing.cuisine,
                link: outing.link,
                note: outing.note,
                visibility: outing.visibility,
            });
        },
    );

    it('leaves out a cuisine typed before the label changed from Restaurant (R5)', () => {
        const form = schema.parse(toOutingFormInput(AN_OUTING));
        expect(toCreateOutingRequest(form, 'CUSTOM').cuisine).toBeNull();
    });
});

describe('Feature: a memory written back in its form (R12)', () => {
    it('writes an absent word as an empty input', () => {
        const memory = {
            outingMemoryId: 'memory-1',
            day: '2026-11-07',
            note: null,
            photoId: null,
        };
        expect(toOutingMemoryFormInput(memory)).toEqual({
            day: '2026-11-07',
            note: '',
        });
        expect(A_DONE_OUTING.memories.map(toOutingMemoryFormInput)).toEqual([
            { day: '2026-11-07', note: 'La mousse au chocolat à volonté !' },
        ]);
    });
});
