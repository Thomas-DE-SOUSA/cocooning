import {
    Body,
    Controller,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type CreateWishRequest,
    CreateWishRequestSchema,
    type WishResponse,
    WishResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { CreateWishUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishResponse } from '../mappers';

// R1, R2: a new wish of the reader.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class CreateWishController {
    constructor(private readonly createWishUseCase: CreateWishUseCase) {}

    @Post(ApiRouterEnum.WISH_CREATE)
    @UseInterceptors(ZodResponse(WishResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(CreateWishRequestSchema))
        request: CreateWishRequest,
    ): Promise<WishResponse> {
        return toWishResponse(
            await this.createWishUseCase.execute(couple, request),
        );
    }
}
