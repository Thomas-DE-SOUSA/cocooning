import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { LocalDiskFileStorage } from './local-disk-file-storage';
import { PHOTO_MAX_SIDE_PX, shrinkPhoto } from './shrink-photo';
import { shrinkStoredPhotos } from './shrink-stored-photos';

const BIG_PHOTO = 'couple-1/wish-photos/wish-1';
const SMALL_PHOTO = 'couple-1/wish-photos/wish-2';
const BROKEN_PHOTO = 'couple-2/instant-photos/photo-1';
const NOT_A_PHOTO = 'couple-2/exports/export-1';

const aBigPng = async () =>
    new Uint8Array(
        await sharp({
            create: {
                width: 2600,
                height: 1800,
                channels: 4,
                background: { r: 30, g: 90, b: 160, alpha: 0.8 },
            },
        })
            .png({ compressionLevel: 0 })
            .toBuffer(),
    );

describe('Feature: shrink once the photos stored before platform decision 0024', () => {
    let rootDirectory: string;
    let disk: LocalDiskFileStorage;
    let bigPhotoSize: number;

    beforeEach(async () => {
        rootDirectory = await mkdtemp(join(tmpdir(), 'cocooning-shrink-'));
        disk = new LocalDiskFileStorage(rootDirectory);
        const big = await aBigPng();
        bigPhotoSize = big.byteLength;
        await disk.store({
            key: BIG_PHOTO,
            content: big,
            contentType: 'image/png',
        });
        await disk.store({
            key: SMALL_PHOTO,
            content: await shrinkPhoto(await aBigPng()),
            contentType: 'image/jpeg',
        });
        await disk.store({
            key: BROKEN_PHOTO,
            content: new Uint8Array([0xff, 0xd8, 0x00]),
            contentType: 'image/heic',
        });
        await disk.store({
            key: NOT_A_PHOTO,
            content: new Uint8Array([1, 2, 3]),
            contentType: 'application/octet-stream',
        });
    });
    afterEach(async () => {
        await rm(rootDirectory, { recursive: true, force: true });
    });

    it('shrinks a big photo in place, under the same key, in JPEG', async () => {
        const report = await shrinkStoredPhotos(rootDirectory);

        const stored = await disk.read(BIG_PHOTO);
        expect(stored?.contentType).toBe('image/jpeg');
        const metadata = await sharp(stored?.content).metadata();
        expect(metadata.width).toBe(PHOTO_MAX_SIDE_PX);
        expect(report).toMatchObject({
            shrunk: 1,
            alreadySmall: 1,
            unreadable: 1,
            bytesBefore: bigPhotoSize,
            bytesAfter: stored?.content.byteLength,
        });
    });

    it('leaves the broken photo and the other files as they were', async () => {
        await shrinkStoredPhotos(rootDirectory);

        await expect(
            readFile(join(rootDirectory, BROKEN_PHOTO)),
        ).resolves.toEqual(Buffer.from([0xff, 0xd8, 0x00]));
        await expect(disk.read(NOT_A_PHOTO)).resolves.toMatchObject({
            contentType: 'application/octet-stream',
        });
    });

    it('changes nothing the second time', async () => {
        await shrinkStoredPhotos(rootDirectory);

        await expect(shrinkStoredPhotos(rootDirectory)).resolves.toEqual({
            shrunk: 0,
            alreadySmall: 2,
            unreadable: 1,
            bytesBefore: 0,
            bytesAfter: 0,
        });
    });
});
