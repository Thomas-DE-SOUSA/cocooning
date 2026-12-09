import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type GroceryProductParamsRequest,
    GroceryProductParamsRequestSchema,
} from '@cocooning/couple-contract/groceries';
import { DeleteGroceryProductUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';

// R7: a product leaves the three lists.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class DeleteGroceryProductController {
    constructor(
        private readonly deleteGroceryProductUseCase: DeleteGroceryProductUseCase,
    ) {}

    @Delete(ApiRouterEnum.GROCERY_PRODUCT_DELETE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GroceryProductParamsRequestSchema))
        params: GroceryProductParamsRequest,
    ): Promise<void> {
        await this.deleteGroceryProductUseCase.execute(couple, params);
    }
}
