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
import { UnclaimWishUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';

// R7: « Je ne m'en occupe plus », by the giver only.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class UnclaimWishController {
    constructor(private readonly unclaimWishUseCase: UnclaimWishUseCase) {}

    @Delete(ApiRouterEnum.WISH_UNCLAIM)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
    ): Promise<void> {
        await this.unclaimWishUseCase.execute(couple, params);
    }
}
