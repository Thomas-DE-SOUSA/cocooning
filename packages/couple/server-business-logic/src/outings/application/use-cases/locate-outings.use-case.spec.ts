import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsException } from '../../domain/exceptions/outings.exception';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_STRANGER,
    COUPLE_ID,
    MAGENTA_PLACE,
    OTHER_COUPLE_ID,
    TYPED_ADDRESS,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: the operating command locates the dates typed by hand (R15, decision 0071)', () => {
    let ctx: OutingsTestContext;
    let label: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [label] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
    });
    afterEach(() => OutingId.resetForTests());

    const locate = () => ctx.locateOutingsUseCase().execute();
    const positions = () =>
        ctx.outingRepository.storedSnapshots.map(
            ({ coupleId, latitude, version }) => ({
                coupleId,
                latitude,
                version,
            }),
        );

    it('looks up the dates of every couple with an address and no position, one at a time, and saves each found', async () => {
        ctx.givenOutingOf(AS_A, label, { address: TYPED_ADDRESS });
        ctx.givenOutingOf(AS_STRANGER, label, { address: 'Via Roma 1' });
        ctx.placeSearch.willFind([MAGENTA_PLACE]);
        await expect(locate()).resolves.toEqual({
            found: 2,
            notFound: 0,
            failed: 0,
        });
        expect(ctx.placeSearch.locatedAddresses).toEqual([
            TYPED_ADDRESS,
            'Via Roma 1',
        ]);
        expect(ctx.placeSearchPacer.waits).toBe(1);
        expect(positions()).toEqual([
            { coupleId: COUPLE_ID, latitude: 48.8724, version: 2 },
            { coupleId: OTHER_COUPLE_ID, latitude: 48.8724, version: 2 },
        ]);
        expect(ctx.outingRepository.persistedEvents).toEqual([]);
    });

    it('skips the dates already placed, without an address or deleted, so a second run asks nothing', async () => {
        ctx.givenOutingOf(AS_A, label, { address: TYPED_ADDRESS });
        ctx.givenOutingOf(AS_A, label, {
            address: TYPED_ADDRESS,
            latitude: 1,
            longitude: 2,
        });
        ctx.givenOutingOf(AS_A, label);
        const gone = ctx.givenOutingOf(AS_A, label, { address: 'Rue' });
        gone.delete(AS_A.userId, ctx.dateTimeProvider.now());
        ctx.outingRepository.seed(gone);
        ctx.placeSearch.willFind([MAGENTA_PLACE]);
        await locate();
        await expect(locate()).resolves.toEqual({
            found: 0,
            notFound: 0,
            failed: 0,
        });
        expect(ctx.placeSearch.locatedAddresses).toEqual([TYPED_ADDRESS]);
        expect(ctx.placeSearchPacer.waits).toBe(0);
    });

    it('counts a date not found and leaves it as it was', async () => {
        ctx.givenOutingOf(AS_A, label, { address: TYPED_ADDRESS });
        await expect(locate()).resolves.toEqual({
            found: 0,
            notFound: 1,
            failed: 0,
        });
        expect(positions()).toEqual([
            { coupleId: COUPLE_ID, latitude: null, version: 1 },
        ]);
    });

    it('counts a failed lookup, logs the date by its id and goes on', async () => {
        const outing = ctx.givenOutingOf(AS_A, label, {
            address: TYPED_ADDRESS,
        });
        ctx.givenOutingOf(AS_A, label, { address: 'Via Roma 1' });
        ctx.placeSearch.willFail(
            new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
                message: 'Place search unavailable',
            }),
        );
        await expect(locate()).resolves.toEqual({
            found: 0,
            notFound: 0,
            failed: 2,
        });
        expect(ctx.logger.entries[0]).toEqual({
            level: 'warn',
            message: 'Outing position lookup failed',
            context: { outingId: outing.id.getValue() },
        });
        expect(JSON.stringify(ctx.logger.entries)).not.toContain('Magenta');
    });
});
