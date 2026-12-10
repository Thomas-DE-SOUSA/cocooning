import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { OutingEditedEvent } from '../../domain/events/outing-edited.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingsException } from '../../domain/exceptions/outings.exception';
import type { Outing } from '../../domain/models/outing.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    DA_MIMMO,
    FULL_DA_MIMMO,
    MILLISECONDS_PER_HOUR,
    NOW,
    PARTNER_A,
    JPEG_PHOTO,
    MAGENTA_PLACE,
    TYPED_ADDRESS,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

const EDITED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: edit a date (R1, R3 to R5, R10)', () => {
    let ctx: OutingsTestContext;
    let restaurant: OutingLabel;
    let bar: OutingLabel;
    let outing: Outing;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [restaurant, bar] = ctx.givenStarterLabelsOf(AS_A) as [
            OutingLabel,
            OutingLabel,
        ];
        outing = ctx.givenOutingOf(AS_A, bar);
        ctx.advanceHours(1);
    });
    afterEach(() => OutingId.resetForTests());

    const edit = (
        context: ExecutionContext,
        details: Partial<typeof FULL_DA_MIMMO> = FULL_DA_MIMMO,
        labelId = restaurant.id.getValue(),
    ) =>
        ctx.editOutingUseCase().execute(context, {
            ...DA_MIMMO,
            ...details,
            labelId,
            outingId: outing.id.getValue(),
        });

    const expectUnchanged = () => {
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            labelId: bar.id.getValue(),
            version: 1,
        });
        expect(ctx.eventPublisher.published).toEqual([]);
    };

    describe('Scenario: R1, the other partner edits a shared date', () => {
        it('returns the date with every new detail and its area computed again', async () => {
            await expect(edit(AS_B)).resolves.toMatchObject({
                outingId: outing.id.getValue(),
                ownerId: PARTNER_A,
                isOwner: false,
                name: 'Da Mimmo',
                labelId: restaurant.id.getValue(),
                area: { kind: 'PARIS_DISTRICT', district: 10 },
                cuisine: 'Italienne',
                updatedAt: EDITED_AT,
            });
        });

        it('stores it at the next version and records one edited event', async () => {
            await edit(AS_B);
            expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
                coupleId: COUPLE_ID,
                version: 2,
                metadata: {
                    createdAt: NOW.toISOString(),
                    updatedAt: EDITED_AT.toISOString(),
                    deletedAt: null,
                },
            });
            const expected = {
                eventId: idOf(13),
                eventName: OutingEditedEvent.EVENT_NAME,
                aggregateId: outing.id.getValue(),
                context: AS_B,
                data: { visibility: 'SHARED', title: 'Da Mimmo' },
                occurredAt: EDITED_AT,
            };
            expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });

        it('writes the position sent again, keeps it when the same address comes without one, and keeps the photo (decisions 0069, 0071)', async () => {
            await ctx.setOutingPhotoUseCase().execute(AS_A, {
                outingId: outing.id.getValue(),
                content: JPEG_PHOTO,
            });
            await expect(edit(AS_B)).resolves.toMatchObject({
                latitude: 48.8724276,
                longitude: 2.3592417,
                photoId: idOf(13),
            });
            await expect(
                edit(AS_B, {
                    ...FULL_DA_MIMMO,
                    latitude: null,
                    longitude: null,
                }),
            ).resolves.toMatchObject({
                latitude: 48.8724276,
                longitude: 2.3592417,
                photoId: idOf(13),
            });
            expect(ctx.placeSearch.locatedAddresses).toEqual([]);
        });

        it('clears the area with the address', async () => {
            await edit(AS_A);
            await expect(edit(AS_A, { address: null })).resolves.toMatchObject({
                address: null,
                area: null,
            });
        });
    });

    describe('Scenario: R1, a date the reader cannot see', () => {
        it('answers not found to the partner for a private date of the author', async () => {
            const secret = ctx.givenOutingOf(
                AS_A,
                bar,
                {},
                {
                    visibility: OutingVisibilityEnum.PRIVATE,
                },
            );
            await expect(
                ctx.editOutingUseCase().execute(AS_B, {
                    ...DA_MIMMO,
                    labelId: bar.id.getValue(),
                    outingId: secret.id.getValue(),
                }),
            ).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            });
        });

        it('answers not found to another couple', async () => {
            await expect(edit(AS_STRANGER)).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            });
            expectUnchanged();
        });
    });

    describe('Scenario: R3, R5, a label that does not fit', () => {
        it('refuses the label of another couple', async () => {
            const label = ctx.givenLabelOf(AS_STRANGER);
            await expect(
                edit(AS_A, DA_MIMMO, label.id.getValue()),
            ).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_LABEL_NOT_FOUND,
            });
            expectUnchanged();
        });

        it('refuses a cuisine once the date leaves the Restaurant', async () => {
            await expect(
                edit(AS_A, FULL_DA_MIMMO, bar.id.getValue()),
            ).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_CUISINE_NOT_ALLOWED,
            });
            expectUnchanged();
        });
    });

    describe('Scenario: the date changed since it was read', () => {
        it('refuses the stale write with OUTING_VERSION_CONFLICT', async () => {
            const other = (await ctx.outingRepository.findVisibleById(
                COUPLE_ID,
                PARTNER_A,
                outing.id.getValue(),
            )) as Outing;
            other.share(PARTNER_A, NOW);
            ctx.outingRepository.simulateConcurrentSave(other);
            await expect(edit(AS_A)).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_VERSION_CONFLICT,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });
    describe('Scenario: R15, the position follows the address', () => {
        const PLACED = {
            address: TYPED_ADDRESS,
            countryCode: 'FR',
            latitude: 1,
            longitude: 2,
        };
        const NEW_ADDRESS = '1 Rue de Rivoli, 75004 Paris';
        let placed: Outing;

        beforeEach(() => {
            placed = ctx.givenOutingOf(AS_A, bar, PLACED);
        });

        const editPlaced = (details: Partial<typeof FULL_DA_MIMMO>) =>
            ctx.editOutingUseCase().execute(AS_A, {
                ...DA_MIMMO,
                ...details,
                labelId: bar.id.getValue(),
                outingId: placed.id.getValue(),
            });

        it('keeps the position of the same address without asking Photon', async () => {
            await expect(
                editPlaced({ ...PLACED, latitude: null, longitude: null }),
            ).resolves.toMatchObject({ latitude: 1, longitude: 2 });
            await expect(editPlaced(PLACED)).resolves.toMatchObject({
                latitude: 1,
            });
            expect(ctx.placeSearch.locatedAddresses).toEqual([]);
        });

        it('looks a new address up again when the form sends back the previous place', async () => {
            ctx.placeSearch.willFind([{ ...MAGENTA_PLACE, countryCode: 'BE' }]);
            await expect(
                editPlaced({ ...PLACED, address: NEW_ADDRESS }),
            ).resolves.toMatchObject({
                address: NEW_ADDRESS,
                countryCode: 'BE',
                area: { kind: 'WORLD', district: null },
                latitude: 48.8724,
                longitude: 2.3592,
            });
            expect(ctx.placeSearch.locatedAddresses).toEqual([NEW_ADDRESS]);
        });

        it('keeps a new country sent with the previous position, and clears the position when Photon fails', async () => {
            ctx.placeSearch.willFail(
                new OutingsException({
                    code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
                    message: 'Place search unavailable',
                }),
            );
            await expect(
                editPlaced({
                    ...PLACED,
                    address: NEW_ADDRESS,
                    countryCode: 'IT',
                }),
            ).resolves.toMatchObject({
                countryCode: 'IT',
                latitude: null,
                longitude: null,
            });
            expect(ctx.outingRepository.storedSnapshots[1]).toMatchObject({
                latitude: null,
                version: 2,
            });
        });

        it('keeps a new place chosen with the new address', async () => {
            await expect(
                editPlaced({ address: NEW_ADDRESS, latitude: 3, longitude: 4 }),
            ).resolves.toMatchObject({ latitude: 3, longitude: 4 });
            expect(ctx.placeSearch.locatedAddresses).toEqual([]);
        });

        it('looks up an address typed on a date that never had a position', async () => {
            ctx.placeSearch.willFind([MAGENTA_PLACE]);
            await expect(
                edit(AS_A, { address: TYPED_ADDRESS }),
            ).resolves.toMatchObject({ latitude: 48.8724, longitude: 2.3592 });
        });

        it('asks nothing when the address goes away', async () => {
            await expect(
                editPlaced({ ...PLACED, address: null }),
            ).resolves.toMatchObject({ address: null, latitude: 1 });
            expect(ctx.placeSearch.locatedAddresses).toEqual([]);
        });
    });
});
