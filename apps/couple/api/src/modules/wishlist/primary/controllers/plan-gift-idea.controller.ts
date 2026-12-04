import {
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type GiftIdeaParamsRequest,
    GiftIdeaParamsRequestSchema,
    type GiftIdeaResponse,
    GiftIdeaResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { PlanGiftIdeaUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toGiftIdeaResponse } from '../mappers';

// R15: « Je vais l'offrir », the idea goes into « À offrir ».
@Controller()
@UseGuards(WishlistCoupleGuard)
export class PlanGiftIdeaController {
    constructor(private readonly planGiftIdeaUseCase: PlanGiftIdeaUseCase) {}

    @Post(ApiRouterEnum.GIFT_IDEA_PLAN)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(GiftIdeaResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
    ): Promise<GiftIdeaResponse> {
        return toGiftIdeaResponse(
            await this.planGiftIdeaUseCase.execute(couple, params),
        );
    }
}
