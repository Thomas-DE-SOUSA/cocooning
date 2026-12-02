import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type WishLabelListResponse,
    WishLabelListResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { ListWishLabelsUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishLabelListResponse } from '../mappers';

// R6: the wish labels of the couple, in creation order.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class ListWishLabelsController {
    constructor(
        private readonly listWishLabelsUseCase: ListWishLabelsUseCase,
    ) {}

    @Get(ApiRouterEnum.WISH_LABEL_LIST)
    @UseInterceptors(ZodResponse(WishLabelListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<WishLabelListResponse> {
        return toWishLabelListResponse(
            await this.listWishLabelsUseCase.execute(couple),
        );
    }
}
