import {
    Controller,
    Get,
    Param,
    type StreamableFile,
    UseGuards,
} from '@nestjs/common';
import {
    type WishParamsRequest,
    WishParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { GetWishPhotoFileUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishPhotoFileResponse } from '../mappers';

// R1, R2: the bytes of the photo of a wish, for the two partners of its couple.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class GetWishPhotoFileController {
    constructor(
        private readonly getWishPhotoFileUseCase: GetWishPhotoFileUseCase,
    ) {}

    @Get(ApiRouterEnum.WISH_PHOTO_FILE_GET)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
    ): Promise<StreamableFile> {
        return toWishPhotoFileResponse(
            await this.getWishPhotoFileUseCase.execute(couple, params),
        );
    }
}
