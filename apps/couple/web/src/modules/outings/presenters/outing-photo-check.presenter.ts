import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';

// R3 on the phone: only the size, as for an instant photo (decision 0069). The declared type is not checked: an iPhone
// may declare image/heif or nothing, and the API reads the format in the bytes. null when the photo may leave.
export function presentOutingPhotoRefusalKey(size: number): string | null {
    if (size < 1) return 'photo.errors.empty';
    if (size > INSTANT_PHOTO_MAX_BYTES) return 'photo.errors.tooHeavy';
    return null;
}
