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
    type GiftIdeaParamsRequest,
    GiftIdeaParamsRequestSchema,
    type GiftIdeaResponse,
    GiftIdeaResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { SetGiftIdeaPhotoUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toGiftIdeaResponse } from '../mappers';
import {
    UploadedWishPhotoPipe,
    WishPhotoFileInterceptor,
    WishPhotoTooLargeInterceptor,
} from '../upload';

// R14, R16: a photo of the phone for the author's idea, in the WISH_PHOTO_FORM_FIELD field like a wish photo.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class UploadGiftIdeaPhotoController {
    constructor(
        private readonly setGiftIdeaPhotoUseCase: SetGiftIdeaPhotoUseCase,
    ) {}

    @Put(ApiRouterEnum.GIFT_IDEA_PHOTO_UPLOAD)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(
        ZodResponse(GiftIdeaResponseSchema),
        WishPhotoTooLargeInterceptor,
        WishPhotoFileInterceptor,
    )
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
        @UploadedFile(UploadedWishPhotoPipe) content: Uint8Array,
    ): Promise<GiftIdeaResponse> {
        return toGiftIdeaResponse(
            await this.setGiftIdeaPhotoUseCase.execute(couple, {
                ...params,
                content,
            }),
        );
    }
}
