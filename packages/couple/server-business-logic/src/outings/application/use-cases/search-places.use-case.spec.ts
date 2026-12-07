import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { OutingsException } from '../../domain/exceptions/outings.exception';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import type { PlaceSuggestion } from '../../domain/value-objects/place-suggestion';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';

const DA_MIMMO: PlaceSuggestion = {
    name: 'Da Mimmo',
    address: 'Boulevard de Magenta, 75010 Paris',
    postcode: '75010',
    city: 'Paris',
    countryCode: 'FR',
    latitude: 48.8724276,
    longitude: 2.3592417,
    kind: 'restaurant',
};

describe('Feature: the places found on OpenStreetMap (R9)', () => {
    let ctx: OutingsTestContext;

    beforeEach(() => {
        ctx = new OutingsTestContext();
    });
    afterEach(() => OutingId.resetForTests());

    const search = (query = 'da mimmo') =>
        ctx.searchPlacesUseCase().execute({ query });

    it('asks Photon the text typed and gives its places as they are', async () => {
        ctx.placeSearch.willFind([DA_MIMMO]);
        await expect(search()).resolves.toEqual([DA_MIMMO]);
        expect(ctx.placeSearch.queries).toEqual(['da mimmo']);
    });

    it('answers an empty list when nothing matches', async () => {
        await expect(search()).resolves.toEqual([]);
    });

    describe('Scenario: R3, R10, only what the date form accepts', () => {
        it('brings a name back to one line within OUTING_NAME_MAX_LENGTH', async () => {
            const long = `  Da \n Mimmo ${'a'.repeat(OUTING_NAME_MAX_LENGTH)}`;
            ctx.placeSearch.willFind([{ ...DA_MIMMO, name: long }]);
            const [place] = await search();
            expect(place?.name).toBe(
                `Da Mimmo ${'a'.repeat(OUTING_NAME_MAX_LENGTH)}`.slice(
                    0,
                    OUTING_NAME_MAX_LENGTH,
                ),
            );
        });

        it('leaves out an address too long, keeps one of exactly the bound', async () => {
            const fits = 'a'.repeat(OUTING_ADDRESS_MAX_LENGTH);
            ctx.placeSearch.willFind([
                { ...DA_MIMMO, address: `${fits}a` },
                { ...DA_MIMMO, address: fits },
            ]);
            const places = await search();
            expect(places.map(({ address }) => address)).toEqual([null, fits]);
        });

        it.each([
            ['a lower-case code', 'it', 'IT'],
            ['a code that is not two letters', 'FRA', null],
            ['no code', null, null],
        ])(
            'reads the country from %s',
            async (_label, countryCode, expected) => {
                ctx.placeSearch.willFind([{ ...DA_MIMMO, countryCode }]);
                const [place] = await search();
                expect(place?.countryCode).toBe(expected);
            },
        );

        it.each([
            ['without a name', { name: ' \n ' }],
            ['north of the pole', { latitude: 90.5 }],
            ['south of the pole', { latitude: -91 }],
            ['past the antimeridian', { longitude: 180.1 }],
            ['at no longitude', { longitude: Number.NaN }],
        ])('drops a place %s', async (_label, change) => {
            ctx.placeSearch.willFind([{ ...DA_MIMMO, ...change }, DA_MIMMO]);
            await expect(search()).resolves.toEqual([DA_MIMMO]);
        });

        it('keeps a place at the edges of the map', async () => {
            const edge = { ...DA_MIMMO, latitude: -90, longitude: 180 };
            ctx.placeSearch.willFind([edge]);
            await expect(search()).resolves.toEqual([edge]);
        });
    });

    it('lets the refusal of an unavailable Photon through', async () => {
        ctx.placeSearch.willFail(
            new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
                message: 'Place search unavailable',
            }),
        );
        await expect(search()).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
        });
    });
});
