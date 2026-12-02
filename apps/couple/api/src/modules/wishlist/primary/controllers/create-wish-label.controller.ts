import {
    Body,
    Controller,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type CreateWishLabelRequest,
    CreateWishLabelRequestSchema,
    type WishLabelResponse,
    WishLabelResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { CreateWishLabelUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishLabelResponse } from '../mappers';

// R6: a new wish label of the couple, within WISH_LABEL_MAX_COUNT.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class CreateWishLabelController {
    constructor(
        private readonly createWishLabelUseCase: CreateWishLabelUseCase,
    ) {}

    @Post(ApiRouterEnum.WISH_LABEL_CREATE)
    @UseInterceptors(ZodResponse(WishLabelResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(CreateWishLabelRequestSchema))
        request: CreateWishLabelRequest,
    ): Promise<WishLabelResponse> {
        return toWishLabelResponse(
            await this.createWishLabelUseCase.execute(couple, request),
        );
    }
}
