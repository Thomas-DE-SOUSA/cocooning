import { OutingsTestApp } from '../outings/outings-test-app';
import { FakePlaceSearch } from '../outings/fake-place-search';
import {
    PARTNER_A,
    STRANGER,
    aWalk,
    daMimmo,
    outingOf,
} from '../outings/outings-test-data';
import {
    CountingPlaceSearchPacer,
    runLocateOutings,
} from './locate-outings-test-data';

const TYPED_ADDRESS = '39 Boulevard de Magenta, 75010 Paris';
const ROMA = 'Via Roma 1';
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

// The dates are created through the API while Photon is down, then the command places them on the same database.
describe('Feature: the owner locates the dates typed before the map (R15, decision 0071)', () => {
    const outings = new OutingsTestApp();
    let placeSearch: FakePlaceSearch;
    let pacer: CountingPlaceSearchPacer;
    let ours: string;
    let theirs: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        placeSearch = new FakePlaceSearch();
        pacer = new CountingPlaceSearchPacer();
        const mine = await outings.starterLabelIds(PARTNER_A);
        const strangers = await outings.starterLabelIds(STRANGER);
        outings.placeSearch.failNextSearches();
        ours = await outings.createdId(
            PARTNER_A,
            daMimmo(mine['Restaurant'] ?? ''),
            'PRIVATE',
        );
        theirs = await outings.createdId(STRANGER, {
            ...aWalk(strangers['Balade'] ?? ''),
            address: ROMA,
        });
        await outings.createdId(PARTNER_A, aWalk(mine['Balade'] ?? ''));
    });

    const latitudeOf = async (userId: string, outingId: string) =>
        outingOf(await outings.get(userId, outingId)).latitude;

    it('places the dates of every couple, one Photon call at a time, and prints counts only', async () => {
        placeSearch.willFind([MAGENTA]);
        const run = await runLocateOutings([], placeSearch, pacer);
        expect(run).toEqual({
            exitCode: 0,
            output: 'Outings located: 2 found, 0 not found, 0 failed\n',
            errorOutput: '',
        });
        expect(placeSearch.queries).toEqual([TYPED_ADDRESS, ROMA]);
        expect(pacer.waits).toBe(1);
        expect(await latitudeOf(PARTNER_A, ours)).toBe(48.8724);
        expect(await latitudeOf(STRANGER, theirs)).toBe(48.8724);
    });

    it('asks nothing on a second run', async () => {
        placeSearch.willFind([MAGENTA]);
        await runLocateOutings([], placeSearch, pacer);
        const again = new FakePlaceSearch();
        expect(await runLocateOutings([], again, pacer)).toMatchObject({
            exitCode: 0,
            output: 'Outings located: 0 found, 0 not found, 0 failed\n',
        });
        expect(again.queries).toEqual([]);
    });

    it('counts the dates not found and failed, and leaves them without position', async () => {
        expect((await runLocateOutings([], placeSearch, pacer)).output).toBe(
            'Outings located: 0 found, 2 not found, 0 failed\n',
        );
        placeSearch.failNextSearches();
        expect((await runLocateOutings([], placeSearch, pacer)).output).toBe(
            'Outings located: 0 found, 0 not found, 2 failed\n',
        );
        expect(await latitudeOf(PARTNER_A, ours)).toBeNull();
    });

    it('refuses an argument with exit code 64', async () => {
        expect(await runLocateOutings(['now'], placeSearch, pacer)).toEqual({
            exitCode: 64,
            output: '',
            errorOutput: 'Usage: locate-outings\n',
        });
        expect(placeSearch.queries).toEqual([]);
    });
});
