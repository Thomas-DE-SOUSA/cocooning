import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Put,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type GiftIdeaParamsRequest,
    GiftIdeaParamsRequestSchema,
    type SetWishPhotoFromLinkRequest,
    SetWishPhotoFromLinkRequestSchema,
    type GiftIdeaResponse,
    GiftIdeaResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { SetGiftIdeaPhotoFromLinkUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toGiftIdeaResponse } from '../mappers';

// R14, decision 0067: once the idea is saved, the API downloads the image « Remplir » found and keeps it.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class SetGiftIdeaPhotoFromLinkController {
    constructor(
        private readonly setGiftIdeaPhotoFromLinkUseCase: SetGiftIdeaPhotoFromLinkUseCase,
    ) {}

    @Put(ApiRouterEnum.GIFT_IDEA_PHOTO_FROM_LINK)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(GiftIdeaResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
        @Body(new ZodValidationPipe(SetWishPhotoFromLinkRequestSchema))
        request: SetWishPhotoFromLinkRequest,
    ): Promise<GiftIdeaResponse> {
        return toGiftIdeaResponse(
            await this.setGiftIdeaPhotoFromLinkUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
