import {
    Controller,
    Get,
    Param,
    type StreamableFile,
    UseGuards,
} from '@nestjs/common';
import {
    type GiftIdeaParamsRequest,
    GiftIdeaParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { GetGiftIdeaPhotoFileUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishPhotoFileResponse } from '../mappers';

// R13, R14: the bytes of the photo of an idea, for its author only.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class GetGiftIdeaPhotoFileController {
    constructor(
        private readonly getGiftIdeaPhotoFileUseCase: GetGiftIdeaPhotoFileUseCase,
    ) {}

    @Get(ApiRouterEnum.GIFT_IDEA_PHOTO_FILE_GET)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
    ): Promise<StreamableFile> {
        return toWishPhotoFileResponse(
            await this.getGiftIdeaPhotoFileUseCase.execute(couple, params),
        );
    }
}
