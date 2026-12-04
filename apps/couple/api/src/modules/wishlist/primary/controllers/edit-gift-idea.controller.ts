import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type EditGiftIdeaRequest,
    EditGiftIdeaRequestSchema,
    type GiftIdeaParamsRequest,
    GiftIdeaParamsRequestSchema,
    type GiftIdeaResponse,
    GiftIdeaResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { EditGiftIdeaUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toGiftIdeaResponse } from '../mappers';

// R14, R16: the author edits their idea.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class EditGiftIdeaController {
    constructor(private readonly editGiftIdeaUseCase: EditGiftIdeaUseCase) {}

    @Patch(ApiRouterEnum.GIFT_IDEA_EDIT)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(GiftIdeaResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GiftIdeaParamsRequestSchema))
        params: GiftIdeaParamsRequest,
        @Body(new ZodValidationPipe(EditGiftIdeaRequestSchema))
        request: EditGiftIdeaRequest,
    ): Promise<GiftIdeaResponse> {
        return toGiftIdeaResponse(
            await this.editGiftIdeaUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
