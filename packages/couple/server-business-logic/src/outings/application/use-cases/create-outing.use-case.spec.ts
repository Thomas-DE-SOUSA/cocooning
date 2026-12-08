import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OutingStatusEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../../domain/exceptions/outings.exception';
import { OutingCreatedEvent } from '../../domain/events/outing-created.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import type { OutingDetailsInput } from '../../domain/value-objects/outing-details';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_STRANGER,
    COUPLE_ID,
    DA_MIMMO,
    FULL_DA_MIMMO,
    MAGENTA_PLACE,
    NOW,
    PARTNER_A,
    TYPED_ADDRESS,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

const unavailable = (code: string = 'OUTING_PLACE_SEARCH_UNAVAILABLE') =>
    new OutingsException({
        code: code as 'OUTING_PLACE_SEARCH_UNAVAILABLE',
        message: 'Place search unavailable',
    });

describe('Feature: create a date (R1, R3 to R5, R10)', () => {
    let ctx: OutingsTestContext;
    let restaurant: OutingLabel;
    let bar: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [restaurant, bar] = ctx.givenStarterLabelsOf(AS_A) as [
            OutingLabel,
            OutingLabel,
        ];
    });
    afterEach(() => OutingId.resetForTests());

    const create = (
        details: Partial<OutingDetailsInput> = {},
        visibility: string = OutingVisibilityEnum.SHARED,
        context: ExecutionContext = AS_A,
    ) =>
        ctx.createOutingUseCase().execute(context, {
            ...DA_MIMMO,
            labelId: restaurant.id.getValue(),
            ...details,
            visibility: visibility as 'SHARED',
        });

    const expectNothingStored = () => {
        expect(ctx.outingRepository.storedSnapshots).toEqual([]);
        expect(ctx.eventPublisher.published).toEqual([]);
    };

    describe('Scenario: a partner adds a restaurant with every detail', () => {
        it('returns the date, its texts trimmed and its area read from the postcode', async () => {
            await expect(create(FULL_DA_MIMMO)).resolves.toEqual({
                outingId: idOf(11),
                ownerId: PARTNER_A,
                isOwner: true,
                name: 'Da Mimmo',
                labelId: restaurant.id.getValue(),
                address: '39 Boulevard de Magenta, 75010 Paris',
                countryCode: null,
                area: { kind: 'PARIS_DISTRICT', district: 10 },
                priceRange: 'MEDIUM',
                fixedPriceCents: 2_500,
                cuisine: 'Italienne',
                link: 'https://damimmo.example/',
                note: 'La burrata',
                latitude: 48.8724276,
                longitude: 2.3592417,
                photoId: null,
                visibility: OutingVisibilityEnum.SHARED,
                status: OutingStatusEnum.PLANNED,
                memories: [],
                updatedAt: NOW,
            });
        });

        it('stores it planned, at version 1, and persists then publishes one created event', async () => {
            await create();
            expect(ctx.outingRepository.storedSnapshots).toEqual([
                {
                    id: idOf(11),
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    name: 'Da Mimmo',
                    labelId: restaurant.id.getValue(),
                    address: null,
                    countryCode: null,
                    area: null,
                    priceRange: null,
                    fixedPriceCents: null,
                    cuisine: null,
                    link: null,
                    note: null,
                    latitude: null,
                    longitude: null,
                    photo: null,
                    visibility: OutingVisibilityEnum.SHARED,
                    status: OutingStatusEnum.PLANNED,
                    memories: [],
                    version: 1,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: NOW.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
            const expected = {
                eventId: idOf(12),
                eventName: OutingCreatedEvent.EVENT_NAME,
                aggregateId: idOf(11),
                context: AS_A,
                data: { ownerId: PARTNER_A, visibility: 'SHARED' },
                occurredAt: NOW,
            };
            expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
            expect(JSON.stringify(ctx.eventPublisher.published)).not.toContain(
                'Da Mimmo',
            );
        });
    });

    describe('Scenario: R1, « Rien que pour moi »', () => {
        it('creates a private date', async () => {
            await expect(
                create({}, OutingVisibilityEnum.PRIVATE),
            ).resolves.toMatchObject({ visibility: 'PRIVATE' });
        });
    });

    describe('Scenario: R5, a cuisine outside the Restaurant label', () => {
        it('refuses it with OUTING_CUISINE_NOT_ALLOWED and stores nothing', async () => {
            await expect(
                create({ labelId: bar.id.getValue(), cuisine: 'Tapas' }),
            ).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_CUISINE_NOT_ALLOWED,
            });
            expectNothingStored();
        });

        it('accepts a blank cuisine on another label', async () => {
            await expect(
                create({ labelId: bar.id.getValue(), cuisine: '  ' }),
            ).resolves.toMatchObject({ cuisine: null });
        });
    });

    describe('Scenario: R3, a label the couple does not have', () => {
        it.each([
            ['an unknown label', () => '00000000-0000-7000-8000-0000000000ff'],
            [
                'a label of another couple',
                () => ctx.givenLabelOf(AS_STRANGER).id.getValue(),
            ],
        ])(
            'refuses %s with OUTING_LABEL_NOT_FOUND',
            async (_label, labelId) => {
                await expect(
                    create({ labelId: labelId() }),
                ).rejects.toMatchObject({
                    code: OutingsExceptionCodeEnum.OUTING_LABEL_NOT_FOUND,
                });
                expectNothingStored();
            },
        );
    });

    describe('Scenario: R3, R4, a detail that breaks the rules', () => {
        it.each([
            ['an empty name', { name: ' ' }, 'OUTING_NAME_INVALID'],
            [
                'a name too long',
                { name: 'a'.repeat(121) },
                'OUTING_NAME_INVALID',
            ],
            [
                'an address too long',
                { address: 'a'.repeat(301) },
                'OUTING_ADDRESS_INVALID',
            ],
            [
                'a country that is not two letters',
                { address: 'Roma', countryCode: 'I1' },
                'OUTING_ADDRESS_INVALID',
            ],
            [
                'a negative price',
                { fixedPriceCents: -1 },
                'OUTING_FIXED_PRICE_INVALID',
            ],
            [
                'a price in fractions of a cent',
                { fixedPriceCents: 1.5 },
                'OUTING_FIXED_PRICE_INVALID',
            ],
            [
                'a price too high',
                { fixedPriceCents: 100_000_001 },
                'OUTING_FIXED_PRICE_INVALID',
            ],
            [
                'a cuisine too long',
                { cuisine: 'a'.repeat(41) },
                'OUTING_CUISINE_INVALID',
            ],
            [
                'a link that is not a web address',
                { link: 'ftp://damimmo.example' },
                'OUTING_LINK_INVALID',
            ],
            [
                'a link too long',
                { link: `https://a.example/${'a'.repeat(2000)}` },
                'OUTING_LINK_INVALID',
            ],
            [
                'a note too long',
                { note: 'a'.repeat(2001) },
                'OUTING_NOTE_INVALID',
            ],
            [
                'a latitude without its longitude',
                { latitude: 48.87 },
                'OUTING_POSITION_INVALID',
            ],
            [
                'a longitude without its latitude',
                { longitude: 2.36 },
                'OUTING_POSITION_INVALID',
            ],
            [
                'a latitude past the pole',
                { latitude: 90.1, longitude: 2.36 },
                'OUTING_POSITION_INVALID',
            ],
            [
                'a longitude past the antimeridian',
                { latitude: 48.87, longitude: -180.1 },
                'OUTING_POSITION_INVALID',
            ],
        ])('refuses %s and stores nothing', async (_label, details, code) => {
            await expect(create(details)).rejects.toMatchObject({ code });
            expectNothingStored();
        });

        it('accepts a free entry, a blank link and the highest price', async () => {
            await expect(
                create({ fixedPriceCents: 0, link: ' ' }),
            ).resolves.toMatchObject({ fixedPriceCents: 0, link: null });
            await expect(
                create({ fixedPriceCents: 100_000_000 }),
            ).resolves.toMatchObject({ fixedPriceCents: 100_000_000 });
        });
    });

    describe('Scenario: decision 0069, the position of a place found', () => {
        it('keeps a position at the edges of the map', async () => {
            await expect(
                create({ latitude: -90, longitude: 180 }),
            ).resolves.toMatchObject({ latitude: -90, longitude: 180 });
        });
    });

    describe('Scenario: R10, a place found abroad', () => {
        it('keeps the country in capitals and puts the date in the world', async () => {
            await expect(
                create({
                    address: 'Via Roma 1, 00100 Roma',
                    countryCode: 'it',
                }),
            ).resolves.toMatchObject({
                countryCode: 'IT',
                area: { kind: 'WORLD', district: null },
            });
        });

        it('drops a country without an address', async () => {
            await expect(
                create({ address: null, countryCode: 'IT' }),
            ).resolves.toMatchObject({
                address: null,
                countryCode: null,
                area: null,
            });
        });
    });

    describe('Scenario: the in-process publication fails', () => {
        it('keeps the date and its domain event, and logs one warning', async () => {
            ctx.eventPublisher.failWith(new Error('bus down'));
            await create();
            expect(ctx.outingRepository.storedSnapshots).toHaveLength(1);
            expect(ctx.outingRepository.persistedEvents).toHaveLength(1);
            expect(ctx.logger.entries.map(({ level }) => level)).toEqual([
                'warn',
            ]);
        });
    });
    describe('Scenario: R15, an address typed by hand gets its position', () => {
        const typed = { address: TYPED_ADDRESS };

        it('asks Photon the address once and returns the position and country found', async () => {
            ctx.placeSearch.willFind([MAGENTA_PLACE]);
            await expect(create(typed)).resolves.toMatchObject({
                address: TYPED_ADDRESS,
                countryCode: 'FR',
                area: { kind: 'PARIS_DISTRICT', district: 10 },
                latitude: 48.8724,
                longitude: 2.3592,
            });
            expect(ctx.placeSearch.locatedAddresses).toEqual([TYPED_ADDRESS]);
            expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
                countryCode: 'FR',
                latitude: 48.8724,
                longitude: 2.3592,
                version: 1,
            });
        });

        it('keeps the country of the date and computes the area again from a country found', async () => {
            ctx.placeSearch.willFind([{ ...MAGENTA_PLACE, countryCode: 'IT' }]);
            await expect(
                create({ address: 'Via Roma 1', countryCode: null }),
            ).resolves.toMatchObject({
                countryCode: 'IT',
                area: { kind: 'WORLD', district: null },
            });
            ctx.placeSearch.willFind([{ ...MAGENTA_PLACE, countryCode: 'IT' }]);
            await expect(
                create({ ...typed, countryCode: 'FR' }),
            ).resolves.toMatchObject({ countryCode: 'FR' });
        });

        it('drops a country found that is no ISO code', async () => {
            ctx.placeSearch.willFind([{ ...MAGENTA_PLACE, countryCode: 'I1' }]);
            await expect(create(typed)).resolves.toMatchObject({
                countryCode: null,
                latitude: 48.8724,
            });
        });

        it('stores the date without position when Photon finds nothing or a position off the map', async () => {
            await expect(create(typed)).resolves.toMatchObject({
                latitude: null,
                longitude: null,
            });
            ctx.placeSearch.willFind([{ ...MAGENTA_PLACE, latitude: 91 }]);
            await expect(create(typed)).resolves.toMatchObject({
                latitude: null,
            });
            ctx.placeSearch.willFind([{ ...MAGENTA_PLACE, longitude: -181 }]);
            await expect(create(typed)).resolves.toMatchObject({
                longitude: null,
            });
            expect(ctx.logger.entries).toEqual([]);
        });

        it('saves the date without position when Photon fails, and logs its id alone', async () => {
            ctx.placeSearch.willFail(unavailable());
            await expect(create(typed)).resolves.toMatchObject({
                outingId: idOf(11),
                latitude: null,
            });
            expect(ctx.outingRepository.storedSnapshots).toHaveLength(1);
            expect(ctx.eventPublisher.published).toHaveLength(1);
            expect(ctx.logger.entries).toEqual([
                {
                    level: 'warn',
                    message: 'Outing position lookup failed',
                    context: { outingId: idOf(11) },
                },
            ]);
        });

        it('lets any other failure through and stores nothing', async () => {
            ctx.placeSearch.willFail(unavailable('OUTING_NOT_FOUND'));
            await expect(create(typed)).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            });
            ctx.placeSearch.willFail(new Error('bug'));
            await expect(create(typed)).rejects.toThrow('bug');
            expectNothingStored();
        });

        it('never asks Photon for a date already placed or without an address', async () => {
            await create(FULL_DA_MIMMO);
            await create({ address: null });
            expect(ctx.placeSearch.locatedAddresses).toEqual([]);
        });
    });
});
