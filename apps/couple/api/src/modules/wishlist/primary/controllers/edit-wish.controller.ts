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
    type EditWishRequest,
    EditWishRequestSchema,
    type WishParamsRequest,
    WishParamsRequestSchema,
    type WishResponse,
    WishResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { EditWishUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, WishlistCoupleGuard } from '../couple';
import { toWishResponse } from '../mappers';

// R5: the author edits their wish.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class EditWishController {
    constructor(private readonly editWishUseCase: EditWishUseCase) {}

    @Patch(ApiRouterEnum.WISH_EDIT)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(WishResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(WishParamsRequestSchema))
        params: WishParamsRequest,
        @Body(new ZodValidationPipe(EditWishRequestSchema))
        request: EditWishRequest,
    ): Promise<WishResponse> {
        return toWishResponse(
            await this.editWishUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
