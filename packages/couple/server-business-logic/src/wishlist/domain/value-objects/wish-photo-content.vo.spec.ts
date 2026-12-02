import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import {
    GIF_IMAGE,
    JPEG_PHOTO,
    PNG_PHOTO,
} from '../../__tests__/fixtures/wishlist-test.data';
import { WishPhotoContent } from './wish-photo-content.vo';

const ofSize = (size: number): Uint8Array => {
    const bytes = new Uint8Array(size);
    bytes.set(JPEG_PHOTO);
    return bytes;
};

describe('Feature: the bytes of a wish photo (R2, decision 0061)', () => {
    describe('Scenario: the formats and the weight of an instant photo', () => {
        it.each([
            ['a JPEG', JPEG_PHOTO, InstantPhotoContentTypeEnum.JPEG],
            ['a PNG', PNG_PHOTO, InstantPhotoContentTypeEnum.PNG],
        ])('reads %s from its first bytes', (_label, bytes, contentType) => {
            const content = WishPhotoContent.create(bytes);
            expect(content.contentType).toBe(contentType);
            expect(content.bytes).toBe(bytes);
        });

        it('accepts exactly INSTANT_PHOTO_MAX_BYTES', () => {
            expect(
                WishPhotoContent.create(ofSize(INSTANT_PHOTO_MAX_BYTES)).bytes,
            ).toHaveLength(INSTANT_PHOTO_MAX_BYTES);
        });
    });

    describe('Scenario: a file that cannot be a wish photo', () => {
        it.each([
            ['a GIF', GIF_IMAGE],
            ['an empty file', new Uint8Array()],
        ])('refuses %s with WISH_PHOTO_INVALID', (_label, bytes) => {
            expect(() => WishPhotoContent.create(bytes)).toThrow(
                expect.objectContaining({
                    code: WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
                }),
            );
        });

        it('refuses one byte too many with WISH_PHOTO_TOO_LARGE and the bound', () => {
            expect(() =>
                WishPhotoContent.create(ofSize(INSTANT_PHOTO_MAX_BYTES + 1)),
            ).toThrow(
                expect.objectContaining({
                    code: WishlistExceptionCodeEnum.WISH_PHOTO_TOO_LARGE,
                    context: { max: INSTANT_PHOTO_MAX_BYTES },
                }),
            );
        });
    });
});
