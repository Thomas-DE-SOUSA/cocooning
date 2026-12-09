import {
    Body,
    Controller,
    Param,
    Put,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type EditGroceryProductRequest,
    EditGroceryProductRequestSchema,
    type GroceryProductParamsRequest,
    GroceryProductParamsRequestSchema,
    type GroceryProductResponse,
    GroceryProductResponseSchema,
} from '@cocooning/couple-contract/groceries';
import { EditGroceryProductUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';
import { toGroceryProductResponse } from '../mappers';

// R7: rename a product or move it to another aisle.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class EditGroceryProductController {
    constructor(
        private readonly editGroceryProductUseCase: EditGroceryProductUseCase,
    ) {}

    @Put(ApiRouterEnum.GROCERY_PRODUCT_EDIT)
    @UseInterceptors(ZodResponse(GroceryProductResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GroceryProductParamsRequestSchema))
        params: GroceryProductParamsRequest,
        @Body(new ZodValidationPipe(EditGroceryProductRequestSchema))
        request: EditGroceryProductRequest,
    ): Promise<GroceryProductResponse> {
        return toGroceryProductResponse(
            await this.editGroceryProductUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
