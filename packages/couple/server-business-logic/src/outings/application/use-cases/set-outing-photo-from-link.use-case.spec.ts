import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    InstantPhotoContentTypeEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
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
    PLACE_IMAGE,
    PNG_PHOTO,
    idOf,
    photoFileKeyOf,
} from '../../__tests__/fixtures/outings-test.data';

const CHANGED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: the image « Remplir » found becomes the photo of the date (R6, decision 0069)', () => {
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

    const setFromLink = (context: ExecutionContext = AS_B) =>
        ctx.setOutingPhotoFromLinkUseCase().execute(context, {
            outingId: outing.id.getValue(),
            imageUrl: PLACE_IMAGE,
        });

    it('downloads the image once and stores it as a photo of the phone, with one photo added event', async () => {
        ctx.linkReader.givenImage(PLACE_IMAGE, PNG_PHOTO);
        await expect(setFromLink()).resolves.toMatchObject({
            photoId: idOf(13),
            updatedAt: CHANGED_AT,
        });
        expect(ctx.linkReader.readAddresses).toEqual([PLACE_IMAGE]);
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(idOf(13))),
        ).resolves.toEqual({
            key: photoFileKeyOf(idOf(13)),
            content: PNG_PHOTO,
            contentType: InstantPhotoContentTypeEnum.PNG,
        });
        expect(ctx.eventPublisher.published).toEqual([
            {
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
            },
        ]);
    });

    it('replaces a former photo and deletes its file', async () => {
        await ctx.setOutingPhotoUseCase().execute(AS_A, {
            outingId: outing.id.getValue(),
            content: JPEG_PHOTO,
        });
        ctx.linkReader.givenImage(PLACE_IMAGE, PNG_PHOTO);
        await setFromLink();
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(idOf(13))),
        ).resolves.toBeNull();
    });

    describe('Scenario: refusals, the date kept without photo', () => {
        const expectNothingStored = () =>
            expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
                photo: null,
                version: 1,
            });

        it('lets the refusal of the reader through', async () => {
            await expect(setFromLink()).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_LINK_FORBIDDEN,
            });
            expectNothingStored();
        });

        it('refuses an image that is not a photo with OUTING_PHOTO_INVALID', async () => {
            ctx.linkReader.givenImage(PLACE_IMAGE, GIF_IMAGE);
            await expect(setFromLink()).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_PHOTO_INVALID,
            });
            expectNothingStored();
        });

        it.each([
            ['the partner, for a private date of the author', AS_B, true],
            ['another couple', AS_STRANGER, false],
        ])(
            'answers not found to %s, before reading any address',
            async (_label, context, secret) => {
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
                ctx.linkReader.givenImage(PLACE_IMAGE, PNG_PHOTO);
                await expect(setFromLink(context)).rejects.toMatchObject({
                    code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
                });
                expect(ctx.linkReader.readAddresses).toEqual([]);
            },
        );
    });
});
