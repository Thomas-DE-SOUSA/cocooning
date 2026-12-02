import {
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Put,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type WishParamsRequest,
    WishParamsRequestSchema,
    type WishResponse,
    WishResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { SetWishPhotoUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishResponse } from '../mappers';
import {
    UploadedWishPhotoPipe,
    WishPhotoFileInterceptor,
    WishPhotoTooLargeInterceptor,
} from '../upload';

// R2, R5: a photo of the phone for the author's wish, sent as multipart/form-data in the WISH_PHOTO_FORM_FIELD field.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class UploadWishPhotoController {
    constructor(private readonly setWishPhotoUseCase: SetWishPhotoUseCase) {}

    @Put(ApiRouterEnum.WISH_PHOTO_UPLOAD)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(
        ZodResponse(WishResponseSchema),
        WishPhotoTooLargeInterceptor,
        WishPhotoFileInterceptor,
    )
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
        @UploadedFile(UploadedWishPhotoPipe) content: Uint8Array,
    ): Promise<WishResponse> {
        return toWishResponse(
            await this.setWishPhotoUseCase.execute(couple, {
                ...params,
                content,
            }),
        );
    }
}
