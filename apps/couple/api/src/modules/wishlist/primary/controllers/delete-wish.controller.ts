import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type WishParamsRequest,
    WishParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { DeleteWishUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';

// R5, R12: the author deletes their wish, and its claim with it.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class DeleteWishController {
    constructor(private readonly deleteWishUseCase: DeleteWishUseCase) {}

    @Delete(ApiRouterEnum.WISH_DELETE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
    ): Promise<void> {
        await this.deleteWishUseCase.execute(couple, params);
    }
}
