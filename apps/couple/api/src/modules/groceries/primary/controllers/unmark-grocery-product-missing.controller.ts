import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type GroceryMissingProductParamsRequest,
    GroceryMissingProductParamsRequestSchema,
} from '@cocooning/couple-contract/groceries';
import { UnmarkGroceryProductMissingUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';

// R2: « on l'a » in one list, idempotent; the product stays, struck through.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class UnmarkGroceryProductMissingController {
    constructor(
        private readonly unmarkGroceryProductMissingUseCase: UnmarkGroceryProductMissingUseCase,
    ) {}

    @Delete(ApiRouterEnum.GROCERY_MISSING_PRODUCT_UNMARK)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GroceryMissingProductParamsRequestSchema))
        params: GroceryMissingProductParamsRequest,
    ): Promise<void> {
        await this.unmarkGroceryProductMissingUseCase.execute(couple, params);
    }
}
