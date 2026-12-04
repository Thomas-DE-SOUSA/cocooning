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
    type GiftIdeaParamsRequest,
    GiftIdeaParamsRequestSchema,
    type MarkGiftIdeaPurchasedRequest,
    MarkGiftIdeaPurchasedRequestSchema,
    type GiftIdeaResponse,
    GiftIdeaResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { MarkGiftIdeaPurchasedUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toGiftIdeaResponse } from '../mappers';

// R15: the author ticks or clears « Acheté » on a planned idea.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class MarkGiftIdeaPurchasedController {
    constructor(
        private readonly markGiftIdeaPurchasedUseCase: MarkGiftIdeaPurchasedUseCase,
    ) {}

    @Patch(ApiRouterEnum.GIFT_IDEA_PURCHASE_MARK)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(GiftIdeaResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
        @Body(new ZodValidationPipe(MarkGiftIdeaPurchasedRequestSchema))
        request: MarkGiftIdeaPurchasedRequest,
    ): Promise<GiftIdeaResponse> {
        return toGiftIdeaResponse(
            await this.markGiftIdeaPurchasedUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
