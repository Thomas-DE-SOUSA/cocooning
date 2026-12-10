import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { OutingEditedEvent } from '../../domain/events/outing-edited.event';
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
    idOf,
    photoFileKeyOf,
} from '../../__tests__/fixtures/outings-test.data';

const REMOVED_AT = new Date(NOW.getTime() + 2 * MILLISECONDS_PER_HOUR);

describe('Feature: remove the photo of a date (R1, R3)', () => {
    let ctx: OutingsTestContext;
    let restaurant: OutingLabel;
    let outing: Outing;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [restaurant] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
        outing = ctx.givenOutingOf(AS_A, restaurant);
    });
    afterEach(() => OutingId.resetForTests());

    const givenPhoto = async () => {
        ctx.advanceHours(1);
        await ctx.setOutingPhotoUseCase().execute(AS_A, {
            outingId: outing.id.getValue(),
            content: JPEG_PHOTO,
        });
        ctx.advanceHours(1);
    };
    const remove = (context: ExecutionContext = AS_B) =>
        ctx
            .removeOutingPhotoUseCase()
            .execute(context, { outingId: outing.id.getValue() });

    it('lets the other partner remove it: the row forgets it, then its file is deleted, with one edited event', async () => {
        await givenPhoto();
        await expect(remove()).resolves.toBeUndefined();
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            photo: null,
            version: 3,
        });
        await expect(
            ctx.fileStorage.read(photoFileKeyOf(idOf(13))),
        ).resolves.toBeNull();
        expect(ctx.eventPublisher.published.slice(1)).toEqual([
            {
                eventId: idOf(15),
                eventName: OutingEditedEvent.EVENT_NAME,
                aggregateId: outing.id.getValue(),
                context: AS_B,
                data: { visibility: 'SHARED', title: 'Da Mimmo' },
                occurredAt: REMOVED_AT,
            },
        ]);
    });

    it('answers OUTING_PHOTO_NOT_FOUND to a date without a photo', async () => {
        await expect(remove()).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_PHOTO_NOT_FOUND,
        });
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            version: 1,
        });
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
        await givenPhoto();
        await expect(remove(context)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
        });
    });
});
