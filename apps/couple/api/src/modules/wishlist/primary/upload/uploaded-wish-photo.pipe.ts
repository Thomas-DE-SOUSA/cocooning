import { Injectable, type PipeTransform } from '@nestjs/common';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';

type UploadedFile = { readonly buffer: Uint8Array };

// Buffer.isBuffer, not instanceof: Jest runs the app in another realm than the Buffer multer builds.
const isUploadedFile = (value: unknown): value is UploadedFile =>
    typeof value === 'object' &&
    value !== null &&
    'buffer' in value &&
    Buffer.isBuffer(value.buffer);

// R2: a request without the photo field is refused like a file that is not a photo; the domain checks the bytes.
@Injectable()
export class UploadedWishPhotoPipe implements PipeTransform {
    transform(value: unknown): Uint8Array {
        if (isUploadedFile(value)) return value.buffer;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
            message: 'Invalid wish photo content',
        });
    }
}
