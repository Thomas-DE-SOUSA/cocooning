import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    InstantPhotoContentTypeEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { OutingPhotoAddedEvent } from '../../domain/events/outing-photo-added.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import type { Outing } from '../../domain/models/outing.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    GIF_IMAGE,
    JPEG_PHOTO,
    MILLISECONDS_PER_HOUR,
    NOW,
    PNG_PHOTO,
    idOf,
    photoFileKeyOf,
} from '../../__tests__/fixtures/outings-test.data';

const CHANGED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: a photo of the phone for a date (R1, R3, decision 0069)', () => {
    let ctx: OutingsTestContext;
    let restaurant: OutingLabel;
    let outing: Outing;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [restaurant] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
        outing = ctx.givenOutingOf(AS_A, restaurant);
        ctx.advanceHours(1);
    });
    afterEach(() => OutingId.resetForTests());

    const setPhoto = (
        content: Uint8Array = JPEG_PHOTO,
        context: ExecutionContext = AS_B,
    ) =>
        ctx
            .setOutingPhotoUseCase()
            .execute(context, { outingId: outing.id.getValue(), content });

    describe('Scenario: a first photo, by the other partner', () => {
        it('returns the date with its photo id', async () => {
            await expect(setPhoto()).resolves.toMatchObject({
                outingId: outing.id.getValue(),
                isOwner: false,
                photoId: idOf(13),
                updatedAt: CHANGED_AT,
            });
        });

        it('stores the bytes under a key that starts with the couple, typed by the bytes', async () => {
            await setPhoto(PNG_PHOTO);
            await expect(
                ctx.fileStorage.read(photoFileKeyOf(idOf(13))),
            ).resolves.toEqual({
                key: photoFileKeyOf(idOf(13)),
                content: PNG_PHOTO,
                contentType: InstantPhotoContentTypeEnum.PNG,
            });
        });

        it('saves the date at the next version with one photo added event, without the bytes', async () => {
            await setPhoto();
            expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
                photo: {
                    photoId: idOf(13),
                    contentType: InstantPhotoContentTypeEnum.JPEG,
                },
                version: 2,
                metadata: { updatedAt: CHANGED_AT.toISOString() },
            });
            const expected = {
                eventId: idOf(14),
                eventName: OutingPhotoAddedEvent.EVENT_NAME,
                aggregateId: outing.id.getValue(),
                context: AS_B,
                data: {
                    visibility: 'SHARED',
                    title: 'Da Mimmo',
                    outingMemoryId: null,
                },
                occurredAt: CHANGED_AT,
            };
            expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });
    });

    it('stores a new photo under a new key and deletes the file it replaces', async () => {
        const first = await setPhoto(JPEG_PHOTO);
        const second = await setPhoto(PNG_PHOTO, AS_A);
        expect(second.photoId).not.toBe(first.photoId);
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(first.photoId)),
        ).resolves.toBeNull();
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(second.photoId)),
        ).resolves.toMatchObject({ content: PNG_PHOTO });
    });

    describe('Scenario: refusals, nothing stored', () => {
        const expectNothingStored = () => {
            expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
                photo: null,
                version: 1,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        };

        it('refuses a file that is not a photo with OUTING_PHOTO_INVALID', async () => {
            await expect(setPhoto(GIF_IMAGE)).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_PHOTO_INVALID,
            });
            expectNothingStored();
        });

        it('refuses a photo past INSTANT_PHOTO_MAX_BYTES, and takes one of exactly the bound', async () => {
            const tooLarge = new Uint8Array(INSTANT_PHOTO_MAX_BYTES + 1);
            tooLarge.set(JPEG_PHOTO);
            await expect(setPhoto(tooLarge)).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_PHOTO_TOO_LARGE,
                context: { max: INSTANT_PHOTO_MAX_BYTES },
            });
            expectNothingStored();
            await expect(
                setPhoto(tooLarge.subarray(0, INSTANT_PHOTO_MAX_BYTES)),
            ).resolves.toMatchObject({ photoId: idOf(13) });
        });

        it.each([
            ['the partner, for a private date of the author', AS_B, true],
            ['another couple', AS_STRANGER, false],
        ])('answers not found to %s', async (_label, context, secret) => {
            outing = ctx.givenOutingOf(
                AS_A,
                restaurant,
                {},
                {
                    visibility: secret
                        ? OutingVisibilityEnum.PRIVATE
                        : OutingVisibilityEnum.SHARED,
                },
            );
            await expect(setPhoto(JPEG_PHOTO, context)).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            });
        });
    });
});
