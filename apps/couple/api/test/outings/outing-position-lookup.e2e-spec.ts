import { OutingsTestApp } from './outings-test-app';
import { PARTNER_A, PARTNER_B, daMimmo, outingOf } from './outings-test-data';

const TYPED_ADDRESS = '39 Boulevard de Magenta, 75010 Paris';
const NEW_ADDRESS = '1 Rue de Rivoli, 75004 Paris';
const MAGENTA = {
    name: '39',
    address: TYPED_ADDRESS,
    postcode: '75010',
    city: 'Paris',
    countryCode: 'FR',
    latitude: 48.8724,
    longitude: 2.3592,
    kind: null,
};

describe('Feature: a date typed by hand gets its position from its address (R15, decision 0071)', () => {
    const outings = new OutingsTestApp();
    let restaurant: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        restaurant =
            (await outings.starterLabelIds(PARTNER_A))['Restaurant'] ?? '';
    });

    it('answers 201 with the position Photon gives for the address, read back by the partner', async () => {
        outings.placeSearch.willFind([MAGENTA]);
        const response = await outings.create(PARTNER_A, daMimmo(restaurant));
        expect(response.status).toBe(201);
        expect(outingOf(response)).toMatchObject({
            address: TYPED_ADDRESS,
            countryCode: 'FR',
            latitude: 48.8724,
            longitude: 2.3592,
        });
        expect(outings.placeSearch.queries).toEqual([TYPED_ADDRESS]);
        const { outingId } = outingOf(response);
        expect(outingOf(await outings.get(PARTNER_B, outingId))).toMatchObject({
            latitude: 48.8724,
            longitude: 2.3592,
        });
    });

    it('answers 201 without position when Photon is down', async () => {
        outings.placeSearch.failNextSearches();
        const response = await outings.create(PARTNER_A, daMimmo(restaurant));
        expect(response.status).toBe(201);
        expect(outingOf(response)).toMatchObject({
            address: TYPED_ADDRESS,
            latitude: null,
            longitude: null,
        });
    });

    it('looks a new address up again when the form sends back the previous position', async () => {
        outings.placeSearch.willFind([MAGENTA]);
        const created = outingOf(
            await outings.create(PARTNER_A, daMimmo(restaurant)),
        );
        outings.placeSearch.willFind([
            { ...MAGENTA, latitude: 48.8559, longitude: 2.3585 },
        ]);
        const edited = await outings.edit(PARTNER_B, created.outingId, {
            ...daMimmo(restaurant),
            address: NEW_ADDRESS,
            countryCode: created.countryCode,
            latitude: created.latitude,
            longitude: created.longitude,
        });
        expect(edited.status).toBe(200);
        expect(outingOf(edited)).toMatchObject({
            address: NEW_ADDRESS,
            area: { kind: 'PARIS_DISTRICT', district: 4 },
            latitude: 48.8559,
            longitude: 2.3585,
        });
        expect(outings.placeSearch.queries).toEqual([
            TYPED_ADDRESS,
            NEW_ADDRESS,
        ]);
    });

    it('keeps the position of an unchanged address without asking Photon', async () => {
        const created = outingOf(
            await outings.create(PARTNER_A, {
                ...daMimmo(restaurant),
                latitude: 1,
                longitude: 2,
            }),
        );
        const edited = await outings.edit(PARTNER_A, created.outingId, {
            ...daMimmo(restaurant),
            note: 'Le tiramisu',
        });
        expect(outingOf(edited)).toMatchObject({ latitude: 1, longitude: 2 });
        expect(outings.placeSearch.queries).toEqual([]);
    });
});
