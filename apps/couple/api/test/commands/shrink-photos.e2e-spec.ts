import { LocalDiskFileStorage } from '@cocooning/server-infrastructure/storage';
import { TEST_FILE_STORAGE_DIRECTORY } from '../shared/env/test-environment';
import { ONE_PIXEL_PNG, runShrinkPhotos } from './shrink-photos-test-data';

const PHOTO_KEY = '00000000-0000-7000-8000-000000000001/wish-photos/photo-1';
const BROKEN_KEY =
    '00000000-0000-7000-8000-000000000002/instant-photos/photo-1';

// Platform decision 0024: the photos stored before the decorator are shrunk once, in place, on the API's directory.
describe('Feature: the owner shrinks the photos already stored', () => {
    const storage = new LocalDiskFileStorage(TEST_FILE_STORAGE_DIRECTORY);

    beforeEach(async () => {
        await storage.store({
            key: PHOTO_KEY,
            content: ONE_PIXEL_PNG,
            contentType: 'image/png',
        });
        await storage.store({
            key: BROKEN_KEY,
            content: new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]),
            contentType: 'image/jpeg',
        });
    });
    afterEach(async () => {
        await storage.delete(PHOTO_KEY);
        await storage.delete(BROKEN_KEY);
    });

    it('turns a stored photo into a JPEG under the same key, and prints numbers only', async () => {
        const run = await runShrinkPhotos([]);

        const stored = await storage.read(PHOTO_KEY);
        expect(stored?.contentType).toBe('image/jpeg');
        expect(run).toEqual({
            exitCode: 0,
            output:
                'Photos shrunk: 1 shrunk, 0 already small, 1 unreadable; ' +
                `${ONE_PIXEL_PNG.byteLength} bytes before, ${stored?.content.byteLength} bytes after\n`,
            errorOutput: '',
        });
        expect(run.output).not.toContain(PHOTO_KEY);
    });

    it('leaves everything as it is the second time', async () => {
        await runShrinkPhotos([]);

        await expect(runShrinkPhotos([])).resolves.toEqual({
            exitCode: 0,
            output: 'Photos shrunk: 0 shrunk, 1 already small, 1 unreadable; 0 bytes before, 0 bytes after\n',
            errorOutput: '',
        });
    });

    it('refuses an argument: 64 and its usage', async () => {
        await expect(runShrinkPhotos(['--all'])).resolves.toEqual({
            exitCode: 64,
            output: '',
            errorOutput: 'Usage: shrink-photos\n',
        });
    });
});
