import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type WishParamsRequest,
    WishParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { RemoveWishPhotoUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';

// R2, R5: the author removes the photo of their wish, and its file.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class RemoveWishPhotoController {
    constructor(
        private readonly removeWishPhotoUseCase: RemoveWishPhotoUseCase,
    ) {}

    @Delete(ApiRouterEnum.WISH_PHOTO_REMOVE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
    ): Promise<void> {
        await this.removeWishPhotoUseCase.execute(couple, params);
    }
}
