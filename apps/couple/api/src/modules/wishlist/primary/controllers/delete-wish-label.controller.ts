import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type WishLabelParamsRequest,
    WishLabelParamsRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { DeleteWishLabelUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';

// R6: either partner deletes a wish label; its wishes keep living without it.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class DeleteWishLabelController {
    constructor(
        private readonly deleteWishLabelUseCase: DeleteWishLabelUseCase,
    ) {}

    @Delete(ApiRouterEnum.WISH_LABEL_DELETE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishLabelParamsRequestSchema))
        params: WishLabelParamsRequest,
    ): Promise<void> {
        await this.deleteWishLabelUseCase.execute(couple, params);
    }
}
