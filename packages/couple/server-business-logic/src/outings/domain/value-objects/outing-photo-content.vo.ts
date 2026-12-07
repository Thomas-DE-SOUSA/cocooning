import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    type InstantPhotoContentType,
    detectInstantPhotoContentType,
} from '@cocooning/couple-shared-kernel/enums';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';

type OutingPhotoContentProps = {
    readonly bytes: Uint8Array;
    readonly contentType: InstantPhotoContentType;
};

// The bytes of a photo of a date or a memory, sent by the phone or downloaded from the page of the link.
export class OutingPhotoContent extends ValueObject<OutingPhotoContentProps> {
    private constructor(props: OutingPhotoContentProps) {
        super(props);
        Object.freeze(this);
    }

    // Decision 0069: the formats and the weight of an instant photo, read from the first bytes.
    static create(bytes: Uint8Array): OutingPhotoContent {
        if (bytes.length > INSTANT_PHOTO_MAX_BYTES) {
            throw new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_PHOTO_TOO_LARGE,
                message: 'Outing photo too large',
                context: { max: INSTANT_PHOTO_MAX_BYTES },
            });
        }
        const contentType = detectInstantPhotoContentType(bytes);
        if (contentType === null) {
            throw new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_PHOTO_INVALID,
                message: 'Invalid outing photo content',
            });
        }
        return new OutingPhotoContent({ bytes, contentType });
    }

    get bytes(): Uint8Array {
        return this.props.bytes;
    }

    get contentType(): InstantPhotoContentType {
        return this.props.contentType;
    }
}
