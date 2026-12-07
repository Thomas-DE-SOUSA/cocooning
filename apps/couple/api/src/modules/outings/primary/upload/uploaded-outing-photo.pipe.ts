import { Injectable, type PipeTransform } from '@nestjs/common';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsException } from '@cocooning/couple-server-business-logic/outings';

type UploadedFile = { readonly buffer: Uint8Array };

// Buffer.isBuffer, not instanceof: Jest runs the app in another realm than the Buffer multer builds.
const isUploadedFile = (value: unknown): value is UploadedFile =>
    typeof value === 'object' &&
    value !== null &&
    'buffer' in value &&
    Buffer.isBuffer(value.buffer);

// A request without the photo field is refused like a file that is not a photo; the domain checks the bytes.
@Injectable()
export class UploadedOutingPhotoPipe implements PipeTransform {
    transform(value: unknown): Uint8Array {
        if (isUploadedFile(value)) return value.buffer;
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_PHOTO_INVALID,
            message: 'Invalid outing photo content',
        });
    }
}
