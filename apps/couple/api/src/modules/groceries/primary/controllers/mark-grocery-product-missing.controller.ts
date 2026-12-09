import {
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Put,
    UseGuards,
} from '@nestjs/common';
import {
    type GroceryMissingProductParamsRequest,
    GroceryMissingProductParamsRequestSchema,
} from '@cocooning/couple-contract/groceries';
import { MarkGroceryProductMissingUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';

// R2: « il manque » in one list, idempotent.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class MarkGroceryProductMissingController {
    constructor(
        private readonly markGroceryProductMissingUseCase: MarkGroceryProductMissingUseCase,
    ) {}

    @Put(ApiRouterEnum.GROCERY_MISSING_PRODUCT_MARK)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GroceryMissingProductParamsRequestSchema))
        params: GroceryMissingProductParamsRequest,
    ): Promise<void> {
        await this.markGroceryProductMissingUseCase.execute(couple, params);
    }
}
