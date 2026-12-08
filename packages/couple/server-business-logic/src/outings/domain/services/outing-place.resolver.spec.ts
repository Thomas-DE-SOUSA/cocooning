import { createOutingDetails } from '../value-objects/outing-details';
import { locatedOutingDetails } from './outing-place.resolver';

const WITHOUT_ADDRESS = createOutingDetails(
    {
        name: 'Da Mimmo',
        labelId: '00000000-0000-7000-8000-000000000001',
        address: null,
        countryCode: null,
        priceRange: null,
        fixedPriceCents: null,
        cuisine: null,
        link: null,
        note: null,
        latitude: null,
        longitude: null,
    },
    'CUSTOM',
);

// The lookup only ever locates a date with an address; the resolver still leaves one without as it is.
describe('Feature: the position found for an address (R15, decision 0071)', () => {
    it('leaves the details of a date without an address unchanged', () => {
        expect(
            locatedOutingDetails(WITHOUT_ADDRESS, {
                latitude: 1,
                longitude: 2,
                countryCode: 'FR',
            }),
        ).toBe(WITHOUT_ADDRESS);
    });
});
