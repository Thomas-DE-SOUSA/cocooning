import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeOutingMemoryPhotosGateway } from '../../../testing/fake-outing-memory-photos.gateway';
import { FakeOutingPhotosGateway } from '../../../testing/fake-outing-photos.gateway';
import {
    AN_OUTING_LINK_PREVIEW,
    AN_OUTING_PHOTO_FILE,
    AN_OUTING_PHOTO_UPLOAD,
} from '../../../testing/outing-places-fixtures';
import { GetOutingMemoryPhotoFileUseCase } from './get-outing-memory-photo-file.use-case';
import { GetOutingPhotoFileUseCase } from './get-outing-photo-file.use-case';
import { PreviewOutingLinkUseCase } from './preview-outing-link.use-case';
import { RemoveOutingMemoryPhotoUseCase } from './remove-outing-memory-photo.use-case';
import { RemoveOutingPhotoUseCase } from './remove-outing-photo.use-case';
import { SetOutingMemoryPhotoUseCase } from './set-outing-memory-photo.use-case';
import { SetOutingPhotoFromLinkUseCase } from './set-outing-photo-from-link.use-case';
import { SetOutingPhotoUseCase } from './set-outing-photo.use-case';

const OUTING_ID = 'outing-1';
const MEMORY_ID = 'memory-1';
const IMAGE_URL = 'https://damimmo.example/salle.jpg';
const UNREADABLE = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Outing link unreadable',
    backendCode: 'OUTING_LINK_UNREADABLE',
};

describe('Feature: the photo of a date and « Remplir » from the PWA (R3, R6)', () => {
    let gateway: FakeOutingPhotosGateway;

    beforeEach(() => {
        gateway = new FakeOutingPhotosGateway();
    });

    it('reads the page of a link without saving anything', async () => {
        await expect(
            new PreviewOutingLinkUseCase(gateway).execute(IMAGE_URL),
        ).resolves.toEqual(ok(AN_OUTING_LINK_PREVIEW));
        expect(gateway.calls).toEqual([
            { operation: 'previewLink', request: { url: IMAGE_URL } },
        ]);
    });

    it('gives, downloads, reads and removes the photo of a date', async () => {
        await new SetOutingPhotoUseCase(gateway).execute(
            OUTING_ID,
            AN_OUTING_PHOTO_UPLOAD,
        );
        await new SetOutingPhotoFromLinkUseCase(gateway).execute(
            OUTING_ID,
            IMAGE_URL,
        );
        await expect(
            new GetOutingPhotoFileUseCase(gateway).execute(OUTING_ID),
        ).resolves.toEqual(ok(AN_OUTING_PHOTO_FILE));
        await new RemoveOutingPhotoUseCase(gateway).execute(OUTING_ID);
        expect(gateway.calls).toEqual([
            {
                operation: 'upload',
                outingId: OUTING_ID,
                photo: AN_OUTING_PHOTO_UPLOAD,
            },
            {
                operation: 'setFromLink',
                outingId: OUTING_ID,
                request: { imageUrl: IMAGE_URL },
            },
            { operation: 'getFile', outingId: OUTING_ID },
            { operation: 'remove', outingId: OUTING_ID },
        ]);
    });

    it('returns an image that cannot become the photo unchanged (R6)', async () => {
        gateway.givenRefusal(UNREADABLE);
        await expect(
            new SetOutingPhotoFromLinkUseCase(gateway).execute(
                OUTING_ID,
                IMAGE_URL,
            ),
        ).resolves.toEqual(fail(UNREADABLE));
    });
});

describe('Feature: the photo of a memory from the PWA (R12)', () => {
    it('gives, reads and removes it', async () => {
        const gateway = new FakeOutingMemoryPhotosGateway();
        await new SetOutingMemoryPhotoUseCase(gateway).execute(
            OUTING_ID,
            MEMORY_ID,
            AN_OUTING_PHOTO_UPLOAD,
        );
        await expect(
            new GetOutingMemoryPhotoFileUseCase(gateway).execute(
                OUTING_ID,
                MEMORY_ID,
            ),
        ).resolves.toEqual(ok(AN_OUTING_PHOTO_FILE));
        await expect(
            new RemoveOutingMemoryPhotoUseCase(gateway).execute(
                OUTING_ID,
                MEMORY_ID,
            ),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls.map(({ operation }) => operation)).toEqual([
            'upload',
            'getFile',
            'remove',
        ]);
    });
});
