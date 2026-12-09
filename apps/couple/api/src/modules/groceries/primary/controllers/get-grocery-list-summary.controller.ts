import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type GroceryListSummaryResponse,
    GroceryListSummaryResponseSchema,
} from '@cocooning/couple-contract/groceries';
import { GetGroceryListSummaryUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';
import { toGroceryListSummaryResponse } from '../mappers';

// Decision 0077: how many products are missing in « Chez nous » and in my « Chez moi ».
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class GetGroceryListSummaryController {
    constructor(
        private readonly getGroceryListSummaryUseCase: GetGroceryListSummaryUseCase,
    ) {}

    @Get(ApiRouterEnum.GROCERY_LIST_SUMMARY)
    @UseInterceptors(ZodResponse(GroceryListSummaryResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<GroceryListSummaryResponse> {
        return toGroceryListSummaryResponse(
            await this.getGroceryListSummaryUseCase.execute(couple),
        );
    }
}
