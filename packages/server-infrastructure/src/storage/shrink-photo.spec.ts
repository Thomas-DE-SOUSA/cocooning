import sharp from 'sharp';
import { isShrunkPhoto, PHOTO_MAX_SIDE_PX, shrinkPhoto } from './shrink-photo';

const RED = { r: 200, g: 40, b: 40 };
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
// EXIF orientation 6: the camera was turned, the picture is shown rotated by 90 degrees.
const TURNED = 6;

const aPng = async (width: number, height: number) =>
    new Uint8Array(
        await sharp({
            create: { width, height, channels: 4, background: TRANSPARENT },
        })
            .png()
            .toBuffer(),
    );

const aJpeg = async (width: number, height: number, orientation: number) =>
    new Uint8Array(
        await sharp({
            create: { width, height, channels: 3, background: RED },
        })
            .jpeg()
            .withMetadata({ orientation })
            .toBuffer(),
    );

describe('Feature: shrink a photo before it is stored (platform decision 0024)', () => {
    it('brings a big photo within the limit, in JPEG, without enlarging it', async () => {
        const shrunk = await shrinkPhoto(await aPng(3000, 2000));

        const metadata = await sharp(shrunk).metadata();
        expect(metadata.format).toBe('jpeg');
        expect(metadata.width).toBe(PHOTO_MAX_SIDE_PX);
        expect(metadata.height).toBe(853);
    });

    it('keeps a small photo at its size', async () => {
        const metadata = await sharp(
            await shrinkPhoto(await aPng(300, 200)),
        ).metadata();

        expect([metadata.width, metadata.height]).toEqual([300, 200]);
    });

    it('paints a transparency in white', async () => {
        const { data } = await sharp(await shrinkPhoto(await aPng(40, 40)))
            .raw()
            .toBuffer({ resolveWithObject: true });

        expect(Math.min(...data)).toBeGreaterThan(250);
    });

    it('turns a photo by its orientation, then drops every metadata', async () => {
        const shrunk = await shrinkPhoto(await aJpeg(200, 100, TURNED));

        const metadata = await sharp(shrunk).metadata();
        expect([metadata.width, metadata.height]).toEqual([100, 200]);
        expect(metadata.exif).toBeUndefined();
        expect(metadata.orientation).toBeUndefined();
    });

    it('refuses bytes that are not a picture', async () => {
        await expect(
            shrinkPhoto(new Uint8Array([1, 2, 3])),
        ).rejects.toBeDefined();
    });

    it('knows a photo it already shrunk, and no other', async () => {
        const shrunk = await shrinkPhoto(await aPng(3000, 2000));

        await expect(isShrunkPhoto(shrunk, 'image/jpeg')).resolves.toBe(true);
        await expect(isShrunkPhoto(shrunk, 'image/png')).resolves.toBe(false);
        await expect(
            isShrunkPhoto(await aJpeg(2000, 1000, 1), 'image/jpeg'),
        ).resolves.toBe(false);
        await expect(
            isShrunkPhoto(await aJpeg(200, 100, TURNED), 'image/jpeg'),
        ).resolves.toBe(false);
    });
});
