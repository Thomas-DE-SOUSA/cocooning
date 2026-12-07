import 'server-only';
import type { PhotoFileAnswer } from '@/shared/application/photo-file/photo-file-answer';
import {
    readOutingMemoryPhotoFile,
    readOutingPhotoFile,
} from './outing-photo-file.service';
import { outingsModule } from './outings-module.factory';

// Read by the photo route handlers with the session cookie of the request: the browser never calls the API.
export function loadOutingPhotoFile(
    outingIdInput: unknown,
): Promise<PhotoFileAnswer> {
    return readOutingPhotoFile(
        outingIdInput,
        outingsModule().getOutingPhotoFile,
    );
}

export function loadOutingMemoryPhotoFile(
    outingIdInput: unknown,
    outingMemoryIdInput: unknown,
): Promise<PhotoFileAnswer> {
    return readOutingMemoryPhotoFile(
        outingIdInput,
        outingMemoryIdInput,
        outingsModule().getOutingMemoryPhotoFile,
    );
}
