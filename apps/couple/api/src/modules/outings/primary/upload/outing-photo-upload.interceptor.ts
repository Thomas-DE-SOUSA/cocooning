import {
    type CallHandler,
    type ExecutionContext,
    Injectable,
    type NestInterceptor,
    PayloadTooLargeException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
    OUTING_PHOTO_FORM_FIELD,
    OutingsExceptionCodeEnum,
} from '@cocooning/couple-contract/outings';
import { OutingsException } from '@cocooning/couple-server-business-logic/outings';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { catchError, type Observable, throwError } from 'rxjs';

// Decision 0069: multer keeps the photo in memory and stops reading past the bound of an instant photo.
export const OutingPhotoFileInterceptor = FileInterceptor(
    OUTING_PHOTO_FORM_FIELD,
    { limits: { fileSize: INSTANT_PHOTO_MAX_BYTES, files: 1 } },
);

const tooLarge = (): OutingsException =>
    new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_PHOTO_TOO_LARGE,
        message: 'Outing photo too large',
        context: { max: INSTANT_PHOTO_MAX_BYTES },
    });

// Declared before OutingPhotoFileInterceptor: a photo stopped by multer answers 422 OUTING_PHOTO_TOO_LARGE, not 413.
@Injectable()
export class OutingPhotoTooLargeInterceptor implements NestInterceptor {
    intercept(
        _context: ExecutionContext,
        next: CallHandler,
    ): Observable<unknown> {
        return next
            .handle()
            .pipe(
                catchError((error: unknown) =>
                    throwError(() =>
                        error instanceof PayloadTooLargeException
                            ? tooLarge()
                            : error,
                    ),
                ),
            );
    }
}
