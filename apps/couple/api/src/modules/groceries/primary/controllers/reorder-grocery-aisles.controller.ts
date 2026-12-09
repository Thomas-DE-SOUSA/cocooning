import {
    Body,
    Controller,
    Put,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type GroceryAisleListResponse,
    GroceryAisleListResponseSchema,
    type ReorderGroceryAislesRequest,
    ReorderGroceryAislesRequestSchema,
} from '@cocooning/couple-contract/groceries';
import { ReorderGroceryAislesUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';
import { toGroceryAisleListResponse } from '../mappers';

// R8: the whole order of the aisles; answers them in their new order.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class ReorderGroceryAislesController {
    constructor(
        private readonly reorderGroceryAislesUseCase: ReorderGroceryAislesUseCase,
    ) {}

    @Put(ApiRouterEnum.GROCERY_AISLE_REORDER)
    @UseInterceptors(ZodResponse(GroceryAisleListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(ReorderGroceryAislesRequestSchema))
        request: ReorderGroceryAislesRequest,
    ): Promise<GroceryAisleListResponse> {
        return toGroceryAisleListResponse(
            await this.reorderGroceryAislesUseCase.execute(couple, request),
        );
    }
}
