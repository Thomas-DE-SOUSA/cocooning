import {
    Controller,
    Param,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type WishClaimResponse,
    WishClaimResponseSchema,
    type WishParamsRequest,
    WishParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { ClaimWishUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishClaimResponse } from '../mappers';

// R7: « Je m'en occupe ».
@Controller()
@UseGuards(WishlistCoupleGuard)
export class ClaimWishController {
    constructor(private readonly claimWishUseCase: ClaimWishUseCase) {}

    @Post(ApiRouterEnum.WISH_CLAIM)
    @UseInterceptors(ZodResponse(WishClaimResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
    ): Promise<WishClaimResponse> {
        return toWishClaimResponse(
            await this.claimWishUseCase.execute(couple, params),
        );
    }
}
