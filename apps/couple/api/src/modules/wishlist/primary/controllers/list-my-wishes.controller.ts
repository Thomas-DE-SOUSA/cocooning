import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type WishListResponse,
    WishListResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { ListMyWishesUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishListResponse } from '../mappers';

// R1, R4: « Mes envies », without any claim read (R7).
@Controller()
@UseGuards(WishlistCoupleGuard)
export class ListMyWishesController {
    constructor(private readonly listMyWishesUseCase: ListMyWishesUseCase) {}

    @Get(ApiRouterEnum.WISH_LIST_MINE)
    @UseInterceptors(ZodResponse(WishListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<WishListResponse> {
        return toWishListResponse(
            await this.listMyWishesUseCase.execute(couple),
        );
    }
}
