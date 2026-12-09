import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type GroceryAisleParamsRequest,
    GroceryAisleParamsRequestSchema,
} from '@cocooning/couple-contract/groceries';
import { DeleteGroceryAisleUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';

// R8: an aisle without products; one with products is refused with their count.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class DeleteGroceryAisleController {
    constructor(
        private readonly deleteGroceryAisleUseCase: DeleteGroceryAisleUseCase,
    ) {}

    @Delete(ApiRouterEnum.GROCERY_AISLE_DELETE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GroceryAisleParamsRequestSchema))
        params: GroceryAisleParamsRequest,
    ): Promise<void> {
        await this.deleteGroceryAisleUseCase.execute(couple, params);
    }
}
