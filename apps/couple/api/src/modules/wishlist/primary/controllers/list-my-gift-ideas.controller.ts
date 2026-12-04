import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type GiftIdeaListResponse,
    GiftIdeaListResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { ListMyGiftIdeasUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toGiftIdeaListResponse } from '../mappers';

// R13: « Mes idées », the reader's own ideas only.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class ListMyGiftIdeasController {
    constructor(
        private readonly listMyGiftIdeasUseCase: ListMyGiftIdeasUseCase,
    ) {}

    @Get(ApiRouterEnum.GIFT_IDEA_LIST)
    @UseInterceptors(ZodResponse(GiftIdeaListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<GiftIdeaListResponse> {
        return toGiftIdeaListResponse(
            await this.listMyGiftIdeasUseCase.execute(couple),
        );
    }
}
