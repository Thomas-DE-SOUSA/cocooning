import {
    FakeLoggerAdapter,
    InMemoryFileStorage,
} from '@cocooning/shared-kernel/testing';
import sharp from 'sharp';
import { PhotoShrinkingFileStorage } from './photo-shrinking-file-storage';
import { PHOTO_MAX_SIDE_PX } from './shrink-photo';

const KEY = 'couple-1/outing-photos/photo-1';

const aBigPng = async () =>
    new Uint8Array(
        await sharp({
            create: {
                width: 2400,
                height: 2400,
                channels: 4,
                background: { r: 10, g: 120, b: 200, alpha: 0.5 },
            },
        })
            .png({ compressionLevel: 0 })
            .toBuffer(),
    );

describe('Feature: every photo is shrunk on its way to the disk (platform decision 0024)', () => {
    let disk: InMemoryFileStorage;
    let logger: FakeLoggerAdapter;
    let storage: PhotoShrinkingFileStorage;

    beforeEach(() => {
        disk = new InMemoryFileStorage();
        logger = new FakeLoggerAdapter();
        storage = new PhotoShrinkingFileStorage(disk, logger);
    });

    it('writes a photo smaller, in JPEG', async () => {
        const original = await aBigPng();

        await storage.store({
            key: KEY,
            content: original,
            contentType: 'image/png',
        });

        const stored = await storage.read(KEY);
        expect(stored?.contentType).toBe('image/jpeg');
        expect(stored?.content.byteLength).toBeLessThan(
            original.byteLength / 10,
        );
        const metadata = await sharp(stored?.content).metadata();
        expect(metadata.width).toBe(PHOTO_MAX_SIDE_PX);
    });

    it('writes a file that is not a photo as it came', async () => {
        const file = {
            key: 'couple-1/notes/export',
            content: new Uint8Array([1, 2, 3]),
            contentType: 'application/octet-stream',
        };

        await storage.store(file);

        await expect(storage.read(file.key)).resolves.toEqual(file);
        expect(logger.entries).toEqual([]);
    });

    it('keeps a photo it cannot read, and says so by its key only', async () => {
        const broken = {
            key: KEY,
            content: new Uint8Array([0xff, 0xd8, 0x00, 0x01]),
            contentType: 'image/jpeg',
        };

        await storage.store(broken);

        await expect(storage.read(KEY)).resolves.toEqual(broken);
        expect(logger.entries).toHaveLength(1);
        expect(logger.entries[0]).toMatchObject({
            level: 'warn',
            context: { key: KEY, contentType: 'image/jpeg' },
        });
    });

    it('deletes through the disk', async () => {
        await storage.store({
            key: KEY,
            content: await aBigPng(),
            contentType: 'image/png',
        });

        await storage.delete(KEY);

        await expect(storage.read(KEY)).resolves.toBeNull();
    });
});
