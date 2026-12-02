import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type WishClaimListResponse,
    WishClaimListResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { ListMyWishClaimsUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishClaimListResponse } from '../mappers';

// R8: « À offrir », the wishes the reader claimed.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class ListMyWishClaimsController {
    constructor(
        private readonly listMyWishClaimsUseCase: ListMyWishClaimsUseCase,
    ) {}

    @Get(ApiRouterEnum.WISH_CLAIM_LIST)
    @UseInterceptors(ZodResponse(WishClaimListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<WishClaimListResponse> {
        return toWishClaimListResponse(
            await this.listMyWishClaimsUseCase.execute(couple),
        );
    }
}
