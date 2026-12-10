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
    PNG_PHOTO,
    TODAY,
    UNKNOWN_ID,
    idOf,
    photoFileKeyOf,
} from '../../__tests__/fixtures/outings-test.data';

const CHANGED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: a photo of the phone for a memory (R12, decision 0069)', () => {
    let ctx: OutingsTestContext;
    let outing: Outing;
    let memoryId: string;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        const [restaurant] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
        outing = ctx.givenOutingOf(AS_A, restaurant, {}, { done: true });
        memoryId = outing.toSnapshot().memories[0]?.id ?? '';
        ctx.advanceHours(1);
    });
    afterEach(() => OutingId.resetForTests());

    const setPhoto = (
        content: Uint8Array = JPEG_PHOTO,
        context: ExecutionContext = AS_B,
        outingMemoryId = memoryId,
    ) =>
        ctx.setOutingMemoryPhotoUseCase().execute(context, {
            outingId: outing.id.getValue(),
            outingMemoryId,
            content,
        });

    it('returns the date with the photo id of its memory, stored under a key of the couple', async () => {
        const view = await setPhoto(PNG_PHOTO);
        expect(view.memories).toEqual([
            {
                outingMemoryId: memoryId,
                day: TODAY,
                note: null,
                photoId: idOf(15),
            },
        ]);
        expect(view.photoId).toBeNull();
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(idOf(15))),
        ).resolves.toEqual({
            key: photoFileKeyOf(idOf(15)),
            content: PNG_PHOTO,
            contentType: InstantPhotoContentTypeEnum.PNG,
        });
    });

    it('saves the date at the next version with one photo added event, without the bytes', async () => {
        await setPhoto();
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            memories: [
                {
                    id: memoryId,
                    photo: {
                        photoId: idOf(15),
                        contentType: InstantPhotoContentTypeEnum.JPEG,
                    },
                },
            ],
            version: 2,
        });
        const expected = {
            eventId: idOf(16),
            eventName: OutingPhotoAddedEvent.EVENT_NAME,
            aggregateId: outing.id.getValue(),
            context: AS_B,
            data: {
                visibility: 'SHARED',
                title: 'Da Mimmo',
                outingMemoryId: memoryId,
            },
            occurredAt: CHANGED_AT,
        };
        expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
        expect(ctx.eventPublisher.published).toEqual([expected]);
    });

    it('stores a new photo under a new key and deletes the file it replaces', async () => {
        const first = await setPhoto(JPEG_PHOTO);
        const second = await setPhoto(PNG_PHOTO, AS_A);
        const firstId = first.memories[0]?.photoId ?? null;
        const secondId = second.memories[0]?.photoId ?? null;
        expect(secondId).not.toBe(firstId);
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(firstId)),
        ).resolves.toBeNull();
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(secondId)),
        ).resolves.toMatchObject({ content: PNG_PHOTO });
    });

    it('leaves the other memories of the date as they were (R14)', async () => {
        const outingId = outing.id.getValue();
        await ctx.revisitOutingUseCase().execute(AS_A, { outingId });
        const again = await ctx.markOutingDoneUseCase().execute(AS_A, {
            outingId,
            day: '2026-12-08',
            note: null,
            visibility: OutingVisibilityEnum.SHARED,
        });
        const view = await setPhoto();
        expect(view.memories.map(({ photoId }) => photoId)).toEqual([
            null,
            idOf(18),
        ]);
        expect(again.memories[1]?.outingMemoryId).toBe(memoryId);
    });

    describe('Scenario: refusals, nothing stored', () => {
        it.each([
            [
                'a file that is not a photo',
                GIF_IMAGE,
                AS_A,
                OutingsExceptionCodeEnum.OUTING_PHOTO_INVALID,
            ],
            [
                'another couple',
                JPEG_PHOTO,
                AS_STRANGER,
                OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            ],
        ])('refuses %s', async (_label, content, context, code) => {
            await expect(setPhoto(content, context)).rejects.toMatchObject({
                code,
            });
            expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
                version: 1,
            });
        });

        it('answers OUTING_MEMORY_NOT_FOUND to an unknown memory, and stores no file', async () => {
            await expect(
                setPhoto(JPEG_PHOTO, AS_A, UNKNOWN_ID),
            ).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_MEMORY_NOT_FOUND,
            });
            await expect(
                ctx.fileStorage.read(photoFileKeyOf(idOf(15))),
            ).resolves.toBeNull();
        });
    });
});
