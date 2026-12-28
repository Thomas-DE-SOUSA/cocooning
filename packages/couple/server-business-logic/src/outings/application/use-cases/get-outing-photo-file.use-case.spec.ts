import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    InstantPhotoContentTypeEnum,
    type OutingVisibility,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import type { Outing } from '../../domain/models/outing.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    JPEG_PHOTO,
    PNG_PHOTO,
    idOf,
    photoFileKeyOf,
} from '../../__tests__/fixtures/outings-test.data';

const UNKNOWN_BYTES = new Uint8Array([1, 2, 3]);

describe('Feature: read the photo of a date (R1)', () => {
    let ctx: OutingsTestContext;
    let restaurant: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [restaurant] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
    });
    afterEach(() => OutingId.resetForTests());

    const givenOutingWithPhoto = async (
        visibility: OutingVisibility = OutingVisibilityEnum.SHARED,
    ) => {
        const outing = ctx.givenOutingOf(AS_A, restaurant, {}, { visibility });
        await ctx.setOutingPhotoUseCase().execute(AS_A, {
            outingId: outing.id.getValue(),
            content: PNG_PHOTO,
        });
        return outing;
    };
    const read = (outing: Outing, context: ExecutionContext) =>
        ctx
            .getOutingPhotoFileUseCase()
            .execute(context, { outingId: outing.id.getValue() });

    it('gives both partners the bytes of a shared date, typed as stored', async () => {
        const outing = await givenOutingWithPhoto();
        const expected = {
            content: PNG_PHOTO,
            contentType: InstantPhotoContentTypeEnum.PNG,
        };
        await expect(read(outing, AS_A)).resolves.toEqual(expected);
        await expect(read(outing, AS_B)).resolves.toEqual(expected);
    });

    describe('Scenario: platform decision 0024, the stored file was shrunk', () => {
        const givenStoredFile = async (outing: Outing, content: Uint8Array) => {
            const { photoId } = await ctx
                .getOutingUseCase()
                .execute(AS_A, { outingId: outing.id.getValue() });
            await ctx.fileStorage.store({
                key: photoFileKeyOf(photoId),
                content,
                contentType: InstantPhotoContentTypeEnum.JPEG,
            });
        };

        it('types the bytes by their own signature', async () => {
            const outing = await givenOutingWithPhoto();
            await givenStoredFile(outing, JPEG_PHOTO);
            await expect(read(outing, AS_B)).resolves.toEqual({
                content: JPEG_PHOTO,
                contentType: InstantPhotoContentTypeEnum.JPEG,
            });
        });

        it('keeps the type detected when stored for bytes no format names', async () => {
            const outing = await givenOutingWithPhoto();
            await givenStoredFile(outing, UNKNOWN_BYTES);
            await expect(read(outing, AS_B)).resolves.toEqual({
                content: UNKNOWN_BYTES,
                contentType: InstantPhotoContentTypeEnum.PNG,
            });
        });
    });

    it('gives the author the photo of their private date', async () => {
        const outing = await givenOutingWithPhoto(OutingVisibilityEnum.PRIVATE);
        await expect(read(outing, AS_A)).resolves.toMatchObject({
            content: PNG_PHOTO,
        });
    });

    it.each([
        [
            'the partner, for a private date of the author',
            AS_B,
            OutingVisibilityEnum.PRIVATE,
        ],
        ['another couple', AS_STRANGER, OutingVisibilityEnum.SHARED],
    ])('answers not found to %s', async (_label, context, visibility) => {
        const outing = await givenOutingWithPhoto(visibility);
        await expect(read(outing, context)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
        });
    });

    it('answers OUTING_PHOTO_NOT_FOUND to a date without a photo', async () => {
        const outing = ctx.givenOutingOf(AS_A, restaurant);
        await expect(read(outing, AS_A)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_PHOTO_NOT_FOUND,
        });
    });

    it('answers OUTING_DATA_CORRUPTED when the file of the photo is gone', async () => {
        const outing = await givenOutingWithPhoto();
        await ctx.fileStorage.delete(photoFileKeyOf(idOf(13)));
        await expect(read(outing, AS_A)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_DATA_CORRUPTED,
        });
    });
});
