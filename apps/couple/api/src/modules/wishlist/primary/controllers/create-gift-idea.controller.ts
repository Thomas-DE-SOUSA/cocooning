import {
    Body,
    Controller,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type CreateGiftIdeaRequest,
    CreateGiftIdeaRequestSchema,
    type GiftIdeaResponse,
    GiftIdeaResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { CreateGiftIdeaUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toGiftIdeaResponse } from '../mappers';

// R13, R14: a new gift idea of the reader for the partner.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class CreateGiftIdeaController {
    constructor(
        private readonly createGiftIdeaUseCase: CreateGiftIdeaUseCase,
    ) {}

    @Post(ApiRouterEnum.GIFT_IDEA_CREATE)
    @UseInterceptors(ZodResponse(GiftIdeaResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(CreateGiftIdeaRequestSchema))
        request: CreateGiftIdeaRequest,
    ): Promise<GiftIdeaResponse> {
        return toGiftIdeaResponse(
            await this.createGiftIdeaUseCase.execute(couple, request),
        );
    }
}
