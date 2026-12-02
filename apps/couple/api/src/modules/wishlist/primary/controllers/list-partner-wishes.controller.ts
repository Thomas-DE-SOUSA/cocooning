import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type WishListResponse,
    WishListResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { ListPartnerWishesUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishListResponse } from '../mappers';

// R1, R7: « Ses envies », each telling whether the reader claimed it.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class ListPartnerWishesController {
    constructor(
        private readonly listPartnerWishesUseCase: ListPartnerWishesUseCase,
    ) {}

    @Get(ApiRouterEnum.WISH_LIST_PARTNER)
    @UseInterceptors(ZodResponse(WishListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<WishListResponse> {
        return toWishListResponse(
            await this.listPartnerWishesUseCase.execute(couple),
        );
    }
}
