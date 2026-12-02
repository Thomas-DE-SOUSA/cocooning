import { InstantPhotoContentTypeEnum } from './instant-photo-content-type.enum';
import { detectInstantPhotoContentType } from './instant-photo-signature';

const ascii = (text: string): number[] =>
    [...text].map((character) => character.charCodeAt(0));

const ftyp = (brand: string): Uint8Array =>
    new Uint8Array([0, 0, 0, 0x18, ...ascii('ftyp'), ...ascii(brand)]);

describe('Feature: the format of a photo read from its first bytes', () => {
    describe('Scenario: a photo of the phone camera', () => {
        it.each([
            [
                'JPEG',
                new Uint8Array([0xff, 0xd8, 0xff, 0xe0]),
                InstantPhotoContentTypeEnum.JPEG,
            ],
            [
                'PNG',
                new Uint8Array([
                    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
                ]),
                InstantPhotoContentTypeEnum.PNG,
            ],
            [
                'WebP',
                new Uint8Array([
                    ...ascii('RIFF'),
                    0,
                    0,
                    0,
                    0,
                    ...ascii('WEBP'),
                ]),
                InstantPhotoContentTypeEnum.WEBP,
            ],
            ['HEIC', ftyp('heic'), InstantPhotoContentTypeEnum.HEIC],
        ])('recognises %s', (_label, bytes, contentType) => {
            expect(detectInstantPhotoContentType(bytes)).toBe(contentType);
        });
    });

    describe('Scenario: a file that is not an accepted photo', () => {
        it.each([
            ['an empty file', new Uint8Array()],
            ['a GIF', new Uint8Array(ascii('GIF89a'))],
            ['an MP4 video', ftyp('isom')],
            ['an HTML page', new Uint8Array(ascii('<!doctype html>'))],
        ])('answers null for %s', (_label, bytes) => {
            expect(detectInstantPhotoContentType(bytes)).toBeNull();
        });
    });
});
