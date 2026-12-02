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
    type EditWishLabelRequest,
    EditWishLabelRequestSchema,
    type WishLabelParamsRequest,
    WishLabelParamsRequestSchema,
    type WishLabelResponse,
    WishLabelResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { EditWishLabelUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishLabelResponse } from '../mappers';

// R6: either partner renames and recolours a wish label.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class EditWishLabelController {
    constructor(private readonly editWishLabelUseCase: EditWishLabelUseCase) {}

    @Patch(ApiRouterEnum.WISH_LABEL_EDIT)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(WishLabelResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishLabelParamsRequestSchema))
        params: WishLabelParamsRequest,
        @Body(new ZodValidationPipe(EditWishLabelRequestSchema))
        request: EditWishLabelRequest,
    ): Promise<WishLabelResponse> {
        return toWishLabelResponse(
            await this.editWishLabelUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
