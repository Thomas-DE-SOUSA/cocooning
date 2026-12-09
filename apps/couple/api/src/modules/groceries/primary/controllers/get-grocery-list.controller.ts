import {
    Controller,
    Get,
    Param,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type GroceryListParamsRequest,
    GroceryListParamsRequestSchema,
    type GroceryListResponse,
    GroceryListResponseSchema,
} from '@cocooning/couple-contract/groceries';
import { GetGroceryListUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';
import { toGroceryListResponse } from '../mappers';

// R1 to R3: « Chez nous » or my « Chez moi », by aisle, missing or « on l'a ».
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class GetGroceryListController {
    constructor(
        private readonly getGroceryListUseCase: GetGroceryListUseCase,
    ) {}

    @Get(ApiRouterEnum.GROCERY_LIST_GET)
    @UseInterceptors(ZodResponse(GroceryListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GroceryListParamsRequestSchema))
        params: GroceryListParamsRequest,
    ): Promise<GroceryListResponse> {
        return toGroceryListResponse(
            await this.getGroceryListUseCase.execute(couple, params),
        );
    }
}
