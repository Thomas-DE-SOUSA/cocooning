import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { OutingMemoryEditedEvent } from '../../domain/events/outing-memory-edited.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import type { Outing } from '../../domain/models/outing.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    JPEG_PHOTO,
    MILLISECONDS_PER_HOUR,
    NOW,
    UNKNOWN_ID,
    idOf,
    photoFileKeyOf,
} from '../../__tests__/fixtures/outings-test.data';

const REMOVED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: remove the photo of a memory (R12)', () => {
    let ctx: OutingsTestContext;
    let outing: Outing;
    let memoryId: string;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        const [restaurant] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
        outing = ctx.givenOutingOf(AS_A, restaurant, {}, { done: true });
        memoryId = outing.toSnapshot().memories[0]?.id ?? '';
    });
    afterEach(() => OutingId.resetForTests());

    const givenPhoto = () =>
        ctx.setOutingMemoryPhotoUseCase().execute(AS_A, {
            outingId: outing.id.getValue(),
            outingMemoryId: memoryId,
            content: JPEG_PHOTO,
        });
    const remove = (
        context: ExecutionContext = AS_B,
        outingMemoryId = memoryId,
    ) =>
        ctx.removeOutingMemoryPhotoUseCase().execute(context, {
            outingId: outing.id.getValue(),
            outingMemoryId,
        });

    it('lets the other partner remove it: the memory forgets it, then its file is deleted', async () => {
        await givenPhoto();
        ctx.advanceHours(1);
        await expect(remove()).resolves.toBeUndefined();
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            memories: [{ id: memoryId, photo: null }],
            version: 3,
        });
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(idOf(15))),
        ).resolves.toBeNull();
        expect(ctx.eventPublisher.published.slice(1)).toEqual([
            {
                eventId: idOf(17),
                eventName: OutingMemoryEditedEvent.EVENT_NAME,
                aggregateId: outing.id.getValue(),
                context: AS_B,
                data: {
                    visibility: 'SHARED',
                    title: 'Da Mimmo',
                    outingMemoryId: memoryId,
                },
                occurredAt: REMOVED_AT,
            },
        ]);
    });

    it.each([
        [
            'a memory without a photo',
            AS_A,
            (): string => memoryId,
            OutingsExceptionCodeEnum.OUTING_PHOTO_NOT_FOUND,
        ],
        [
            'an unknown memory',
            AS_A,
            (): string => UNKNOWN_ID,
            OutingsExceptionCodeEnum.OUTING_MEMORY_NOT_FOUND,
        ],
        [
            'another couple',
            AS_STRANGER,
            (): string => memoryId,
            OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
        ],
    ])('refuses %s, nothing saved', async (_label, context, memoryOf, code) => {
        await expect(remove(context, memoryOf())).rejects.toMatchObject({
            code,
        });
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            version: 1,
        });
    });
});
