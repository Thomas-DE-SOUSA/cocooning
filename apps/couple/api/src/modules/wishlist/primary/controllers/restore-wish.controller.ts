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
import { RestoreWishUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishResponse } from '../mappers';

// R11: the author puts their wish back.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class RestoreWishController {
    constructor(private readonly restoreWishUseCase: RestoreWishUseCase) {}

    @Post(ApiRouterEnum.WISH_RESTORE)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(WishResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
    ): Promise<WishResponse> {
        return toWishResponse(
            await this.restoreWishUseCase.execute(couple, params),
        );
    }
}
