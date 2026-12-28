import { readdir } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import {
    LocalDiskFileStorage,
    METADATA_SUFFIX,
} from './local-disk-file-storage';
import {
    isPhoto,
    isShrunkPhoto,
    SHRUNK_PHOTO_CONTENT_TYPE,
    shrinkPhoto,
} from './shrink-photo';
import {
    EMPTY_REPORT,
    type PhotoOutcome,
    type StoredPhotosShrinkReport,
    withOutcome,
} from './stored-photos-shrink-report';

async function storedKeysOf(rootDirectory: string): Promise<string[]> {
    const entries = await readdir(rootDirectory, {
        recursive: true,
        withFileTypes: true,
    });
    return entries
        .filter((entry) => entry.isFile())
        .filter((entry) => !entry.name.endsWith(METADATA_SUFFIX))
        .map((entry) =>
            relative(rootDirectory, `${entry.parentPath}${sep}${entry.name}`)
                .split(sep)
                .join('/'),
        );
}

// Null when sharp cannot read the photo: it stays as it is, counted, and still shows. A disk error is not caught.
async function shrunkContentOf(
    content: Uint8Array,
    contentType: string,
): Promise<Uint8Array | 'ALREADY_SMALL' | null> {
    try {
        if (await isShrunkPhoto(content, contentType)) return 'ALREADY_SMALL';
        return await shrinkPhoto(content);
    } catch {
        return null;
    }
}

async function shrinkOne(
    storage: LocalDiskFileStorage,
    key: string,
): Promise<PhotoOutcome> {
    const file = await storage.read(key);
    if (file === null || !isPhoto(file.contentType)) {
        return { kind: 'NOT_A_PHOTO' };
    }
    const content = await shrunkContentOf(file.content, file.contentType);
    if (content === null) return { kind: 'UNREADABLE' };
    if (content === 'ALREADY_SMALL') return { kind: 'ALREADY_SMALL' };
    await storage.store({
        key,
        content,
        contentType: SHRUNK_PHOTO_CONTENT_TYPE,
    });
    return {
        kind: 'SHRUNK',
        before: file.content.byteLength,
        after: content.byteLength,
    };
}

// Platform decision 0024: shrinks once the photos stored before the decorator, in place under the same key. One at
// a time: the VM has one processor. Idempotent: a photo already shrunk is left as it is.
export async function shrinkStoredPhotos(
    rootDirectory: string,
): Promise<StoredPhotosShrinkReport> {
    const storage = new LocalDiskFileStorage(rootDirectory);
    const keys = await storedKeysOf(rootDirectory);
    return keys.reduce<Promise<StoredPhotosShrinkReport>>(
        async (previous, key) =>
            withOutcome(await previous, await shrinkOne(storage, key)),
        Promise.resolve(EMPTY_REPORT),
    );
}
