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
    type SetWishPhotoFromLinkRequest,
    SetWishPhotoFromLinkRequestSchema,
    type WishParamsRequest,
    WishParamsRequestSchema,
    type WishResponse,
    WishResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { SetWishPhotoFromLinkUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishResponse } from '../mappers';

// R3, decision 0061: once the card is saved, the API downloads the image « Remplir » found and keeps it.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class SetWishPhotoFromLinkController {
    constructor(
        private readonly setWishPhotoFromLinkUseCase: SetWishPhotoFromLinkUseCase,
    ) {}

    @Put(ApiRouterEnum.WISH_PHOTO_FROM_LINK)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(WishResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
        @Body(new ZodValidationPipe(SetWishPhotoFromLinkRequestSchema))
        request: SetWishPhotoFromLinkRequest,
    ): Promise<WishResponse> {
        return toWishResponse(
            await this.setWishPhotoFromLinkUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
