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
import { DeleteGiftIdeaUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';

// R16: the author deletes their idea, and the file of its photo.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class DeleteGiftIdeaController {
    constructor(
        private readonly deleteGiftIdeaUseCase: DeleteGiftIdeaUseCase,
    ) {}

    @Delete(ApiRouterEnum.GIFT_IDEA_DELETE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
    ): Promise<void> {
        await this.deleteGiftIdeaUseCase.execute(couple, params);
    }
}
