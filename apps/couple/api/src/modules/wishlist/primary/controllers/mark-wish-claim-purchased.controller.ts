import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type MarkWishClaimPurchasedRequest,
    MarkWishClaimPurchasedRequestSchema,
    type WishClaimResponse,
    WishClaimResponseSchema,
    type WishParamsRequest,
    WishParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { MarkWishClaimPurchasedUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishClaimResponse } from '../mappers';

// R8: the giver ticks or clears « Acheté ».
@Controller()
@UseGuards(WishlistCoupleGuard)
export class MarkWishClaimPurchasedController {
    constructor(
        private readonly markWishClaimPurchasedUseCase: MarkWishClaimPurchasedUseCase,
    ) {}

    @Patch(ApiRouterEnum.WISH_CLAIM_PURCHASE_MARK)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(WishClaimResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
        @Body(new ZodValidationPipe(MarkWishClaimPurchasedRequestSchema))
        request: MarkWishClaimPurchasedRequest,
    ): Promise<WishClaimResponse> {
        return toWishClaimResponse(
            await this.markWishClaimPurchasedUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
