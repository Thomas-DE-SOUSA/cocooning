import sharp from 'sharp';

// Platform decision 0024: a photo is at most 1 280 pixels on its long side, in JPEG of quality 80, without metadata.
export const PHOTO_MAX_SIDE_PX = 1280;
export const PHOTO_JPEG_QUALITY = 80;
export const SHRUNK_PHOTO_CONTENT_TYPE = 'image/jpeg';
const PHOTO_CONTENT_TYPE_PREFIX = 'image/';
const TRANSPARENCY_BACKGROUND = '#ffffff';

export const isPhoto = (contentType: string): boolean =>
    contentType.startsWith(PHOTO_CONTENT_TYPE_PREFIX);

// Turned by its EXIF orientation, never enlarged, flattened on white; sharp keeps no metadata (EXIF, GPS) by default.
// Throws on bytes sharp cannot read.
export async function shrinkPhoto(content: Uint8Array): Promise<Uint8Array> {
    const output = await sharp(content)
        .rotate()
        .resize({
            width: PHOTO_MAX_SIDE_PX,
            height: PHOTO_MAX_SIDE_PX,
            fit: 'inside',
            withoutEnlargement: true,
        })
        .flatten({ background: TRANSPARENCY_BACKGROUND })
        .jpeg({ quality: PHOTO_JPEG_QUALITY, mozjpeg: true })
        .toBuffer();
    return new Uint8Array(output);
}

// A photo this module already wrote: a JPEG within the limits and without EXIF. Shrinking it again would only lose
// quality, so the command of the photos already stored leaves it.
export async function isShrunkPhoto(
    content: Uint8Array,
    contentType: string,
): Promise<boolean> {
    if (contentType !== SHRUNK_PHOTO_CONTENT_TYPE) return false;
    const metadata = await sharp(content).metadata();
    return (
        metadata.format === 'jpeg' &&
        metadata.width <= PHOTO_MAX_SIDE_PX &&
        metadata.height <= PHOTO_MAX_SIDE_PX &&
        metadata.exif === undefined
    );
}
