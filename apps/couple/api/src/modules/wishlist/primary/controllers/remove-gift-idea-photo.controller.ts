import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type GiftIdeaParamsRequest,
    GiftIdeaParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { RemoveGiftIdeaPhotoUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';

// R14, R16: the author removes the photo of their idea, and its file.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class RemoveGiftIdeaPhotoController {
    constructor(
        private readonly removeGiftIdeaPhotoUseCase: RemoveGiftIdeaPhotoUseCase,
    ) {}

    @Delete(ApiRouterEnum.GIFT_IDEA_PHOTO_REMOVE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
    ): Promise<void> {
        await this.removeGiftIdeaPhotoUseCase.execute(couple, params);
    }
}
