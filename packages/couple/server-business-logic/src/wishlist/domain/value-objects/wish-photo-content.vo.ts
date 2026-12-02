import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    type InstantPhotoContentType,
    detectInstantPhotoContentType,
} from '@cocooning/couple-shared-kernel/enums';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';

type WishPhotoContentProps = {
    readonly bytes: Uint8Array;
    readonly contentType: InstantPhotoContentType;
};

// The bytes of a wish photo, sent by the phone or downloaded from the page of the link; never kept in the aggregate.
export class WishPhotoContent extends ValueObject<WishPhotoContentProps> {
    private constructor(props: WishPhotoContentProps) {
        super(props);
        Object.freeze(this);
    }

    // R2, decision 0061: the formats and the weight of an instant photo, read from the first bytes.
    static create(bytes: Uint8Array): WishPhotoContent {
        if (bytes.length > INSTANT_PHOTO_MAX_BYTES) {
            throw new WishlistException({
                code: WishlistExceptionCodeEnum.WISH_PHOTO_TOO_LARGE,
                message: 'Wish photo too large',
                context: { max: INSTANT_PHOTO_MAX_BYTES },
            });
        }
        const contentType = detectInstantPhotoContentType(bytes);
        if (contentType === null) {
            throw new WishlistException({
                code: WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
                message: 'Invalid wish photo content',
            });
        }
        return new WishPhotoContent({ bytes, contentType });
    }

    get bytes(): Uint8Array {
        return this.props.bytes;
    }

    get contentType(): InstantPhotoContentType {
        return this.props.contentType;
    }
}
