import {
    GetOutingMemoryPhotoFileUseCase,
    GetOutingPhotoFileUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_DONE_OUTING,
    AN_OUTING,
    AN_OUTING_PHOTO_FILE,
    FakeOutingMemoryPhotosGateway,
    FakeOutingPhotosGateway,
} from '@cocooning/couple-client-business-logic/testing';
import {
    readOutingMemoryPhotoFile,
    readOutingPhotoFile,
} from './outing-photo-file.service';

const MEMORY_ID = A_DONE_OUTING.memories[0]?.outingMemoryId;

describe('Feature: the photo of a date or of a memory served to the PWA (R3, R12)', () => {
    it('serves the bytes of the photo of a date', async () => {
        const answer = await readOutingPhotoFile(
            AN_OUTING.outingId,
            new GetOutingPhotoFileUseCase(new FakeOutingPhotosGateway()),
        );

        expect(answer).toEqual({ found: true, ...AN_OUTING_PHOTO_FILE });
    });

    it('R1: answers 404 to a private date of the other, as to an invalid id', async () => {
        const photos = new FakeOutingPhotosGateway();
        photos.givenRefusal({
            code: ApiErrorCodeEnum.NOT_FOUND,
            message: 'Gone',
            backendCode: 'OUTING_NOT_FOUND',
        });

        expect(
            await readOutingPhotoFile(
                AN_OUTING.outingId,
                new GetOutingPhotoFileUseCase(photos),
            ),
        ).toEqual({ found: false, status: 404 });
        expect(
            await readOutingPhotoFile(
                'x',
                new GetOutingPhotoFileUseCase(photos),
            ),
        ).toEqual({ found: false, status: 404 });
    });

    it('R12: serves the photo of a memory, and 404 for an invalid memory id', async () => {
        const useCase = new GetOutingMemoryPhotoFileUseCase(
            new FakeOutingMemoryPhotosGateway(),
        );

        expect(
            await readOutingMemoryPhotoFile(
                A_DONE_OUTING.outingId,
                MEMORY_ID,
                useCase,
            ),
        ).toEqual({
            found: true,
            ...AN_OUTING_PHOTO_FILE,
        });
        expect(
            await readOutingMemoryPhotoFile(
                A_DONE_OUTING.outingId,
                'x',
                useCase,
            ),
        ).toEqual({
            found: false,
            status: 404,
        });
    });
});
