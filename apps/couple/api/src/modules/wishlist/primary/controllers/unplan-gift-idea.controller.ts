import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type GiftIdeaParamsRequest,
    GiftIdeaParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { UnplanGiftIdeaUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';

// R15: « Je ne vais plus l'offrir », a plain idea again, « Acheté » cleared.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class UnplanGiftIdeaController {
    constructor(
        private readonly unplanGiftIdeaUseCase: UnplanGiftIdeaUseCase,
    ) {}

    @Delete(ApiRouterEnum.GIFT_IDEA_UNPLAN)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
    ): Promise<void> {
        await this.unplanGiftIdeaUseCase.execute(couple, params);
    }
}
