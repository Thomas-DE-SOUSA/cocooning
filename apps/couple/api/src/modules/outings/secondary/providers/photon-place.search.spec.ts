import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { FakeLoggerAdapter } from '@cocooning/shared-kernel/testing';
import type { FetchFunction } from '../../../../web-reading';
import { PhotonPlaceSearch } from './photon-place.search';

const SETTINGS = {
    baseUrl: 'https://photon.test',
    timeoutMs: 1000,
    resultLimit: 5,
    userAgent: 'Cocooning/test',
    biasLatitude: 48.8566,
    biasLongitude: 2.3522,
};

// The shape answered by Photon for « da mimmo paris », on 2026-12-07.
const DA_MIMMO = {
    type: 'Feature',
    properties: {
        osm_type: 'N',
        osm_id: 3391496703,
        osm_key: 'amenity',
        osm_value: 'restaurant',
        type: 'house',
        name: 'Da Mimmo',
        street: 'Boulevard de Magenta',
        district: 'Paris',
        city: 'Paris',
        country: 'France',
        postcode: '75010',
        countrycode: 'FR',
    },
    geometry: { type: 'Point', coordinates: [2.3592417, 48.8724276] },
};
const collection = (...features: ReadonlyArray<unknown>) => ({
    type: 'FeatureCollection',
    features,
});
const unavailable = {
    code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
};

describe('Feature: the places of OpenStreetMap through Photon (R9, decision 0069)', () => {
    let logger: FakeLoggerAdapter;
    let asked: Array<{ url: string; userAgent: string | null }>;

    beforeEach(() => {
        logger = new FakeLoggerAdapter();
        asked = [];
    });

    const searchAnswering = (answer: () => Promise<Response>) => {
        const fetchFunction: FetchFunction = (url, init) => {
            asked.push({
                url: (url as URL).toString(),
                userAgent: new Headers(init?.headers).get('user-agent'),
            });
            return answer();
        };
        return new PhotonPlaceSearch(SETTINGS, logger, fetchFunction);
    };
    const json =
        (body: unknown, status = 200) =>
        () =>
            Promise.resolve(new Response(JSON.stringify(body), { status }));

    it('asks the configured Photon in French, biased towards Paris, with the User-Agent of the configuration', async () => {
        await searchAnswering(json(collection())).search('da mimmo');
        expect(asked).toEqual([
            {
                url: 'https://photon.test/api/?q=da+mimmo&limit=5&lang=fr&lat=48.8566&lon=2.3522',
                userAgent: 'Cocooning/test',
            },
        ]);
    });

    it('reads a place: its name, address line, postcode, city, country, position and kind', async () => {
        await expect(
            searchAnswering(json(collection(DA_MIMMO))).search('da mimmo'),
        ).resolves.toEqual([
            {
                name: 'Da Mimmo',
                address: 'Boulevard de Magenta, 75010 Paris',
                postcode: '75010',
                city: 'Paris',
                countryCode: 'FR',
                latitude: 48.8724276,
                longitude: 2.3592417,
                kind: 'restaurant',
            },
        ]);
        expect(logger.entries).toEqual([]);
    });

    it('writes the house number before the street', async () => {
        const numbered = {
            ...DA_MIMMO,
            properties: { ...DA_MIMMO.properties, housenumber: '39' },
        };
        const [place] = await searchAnswering(
            json(collection(numbered)),
        ).search('da mimmo');
        expect(place?.address).toBe('39 Boulevard de Magenta, 75010 Paris');
    });

    it('keeps a place with its name only, and leaves out a feature without a name', async () => {
        const bare = {
            properties: { name: 'Italie' },
            geometry: { coordinates: [12.6, 42.6] },
        };
        const nameless = { ...DA_MIMMO, properties: { name: '' } };
        await expect(
            searchAnswering(json(collection(nameless, bare))).search('italie'),
        ).resolves.toEqual([
            {
                name: 'Italie',
                address: null,
                postcode: null,
                city: null,
                countryCode: null,
                latitude: 42.6,
                longitude: 12.6,
                kind: null,
            },
        ]);
    });

    describe('Scenario: R15, an address typed by hand is placed (decision 0071)', () => {
        const house = {
            properties: {
                housenumber: '39',
                street: 'Boulevard de Magenta',
                countrycode: 'FR',
            },
            geometry: { coordinates: [2.3592, 48.8724] },
        };

        it('asks one result and places the address at the first feature, named or not', async () => {
            await expect(
                searchAnswering(json(collection(house, DA_MIMMO))).locate(
                    '39 bd de magenta',
                ),
            ).resolves.toEqual({
                latitude: 48.8724,
                longitude: 2.3592,
                countryCode: 'FR',
            });
            expect(asked[0]?.url).toBe(
                'https://photon.test/api/?q=39+bd+de+magenta&limit=1&lang=fr&lat=48.8566&lon=2.3522',
            );
        });

        it('answers null when Photon finds nothing, and a null country when it gives none', async () => {
            await expect(
                searchAnswering(json(collection())).locate('nowhere'),
            ).resolves.toBeNull();
            const bare = { ...house, properties: {} };
            await expect(
                searchAnswering(json(collection(bare))).locate('39'),
            ).resolves.toMatchObject({ countryCode: null });
        });

        it('answers OUTING_PLACE_SEARCH_UNAVAILABLE when Photon fails', async () => {
            await expect(
                searchAnswering(json({}, 503)).locate('39'),
            ).rejects.toMatchObject(unavailable);
        });
    });

    describe('Scenario: Photon fails, the screen offers « Remplir à la main »', () => {
        it('answers OUTING_PLACE_SEARCH_UNAVAILABLE for a refused request, logged by its status only', async () => {
            await expect(
                searchAnswering(json({}, 429)).search('da mimmo'),
            ).rejects.toMatchObject(unavailable);
            expect(logger.entries).toEqual([
                {
                    level: 'warn',
                    message: 'Photon request refused',
                    context: { statusCode: 429 },
                },
            ]);
        });

        it('answers OUTING_PLACE_SEARCH_UNAVAILABLE for a network failure or a timeout, logged by its kind', async () => {
            const timeout = () =>
                Promise.reject(new DOMException('slow', 'TimeoutError'));
            await expect(
                searchAnswering(timeout).search('da mimmo'),
            ).rejects.toMatchObject(unavailable);
            expect(logger.entries).toEqual([
                {
                    level: 'warn',
                    message: 'Photon request failed',
                    context: { errorName: 'TimeoutError' },
                },
            ]);
        });

        it('logs a failure without a readable name as unknown', async () => {
            const nameless = Object.defineProperty(new Error('down'), 'name', {
                value: 42,
            });
            await expect(
                searchAnswering(() => Promise.reject(nameless)).search('x'),
            ).rejects.toMatchObject(unavailable);
            expect(logger.entries[0]?.context).toEqual({
                errorName: 'unknown',
            });
        });

        it('answers OUTING_PLACE_SEARCH_UNAVAILABLE for a body that is not JSON', async () => {
            const html = () => Promise.resolve(new Response('<html>'));
            await expect(
                searchAnswering(html).search('da mimmo'),
            ).rejects.toMatchObject(unavailable);
            expect(logger.entries[0]?.context).toEqual({
                errorName: 'SyntaxError',
            });
        });

        it('answers OUTING_PLACE_SEARCH_UNAVAILABLE for an answer of another shape', async () => {
            await expect(
                searchAnswering(json({ features: [{ name: 'x' }] })).search(
                    'da mimmo',
                ),
            ).rejects.toMatchObject(unavailable);
            expect(logger.entries).toEqual([
                {
                    level: 'warn',
                    message: 'Photon answer refused',
                    context: {},
                },
            ]);
        });
    });
});
