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
    type WishParamsRequest,
    WishParamsRequestSchema,
    type WishResponse,
    WishResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { SetWishAsideUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishResponse } from '../mappers';

// R9, R10: the author sets their wish aside.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class SetWishAsideController {
    constructor(private readonly setWishAsideUseCase: SetWishAsideUseCase) {}

    @Post(ApiRouterEnum.WISH_SET_ASIDE)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(WishResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
    ): Promise<WishResponse> {
        return toWishResponse(
            await this.setWishAsideUseCase.execute(couple, params),
        );
    }
}
