import {
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type GroceryAisleListResponse,
    GroceryAisleListResponseSchema,
} from '@cocooning/couple-contract/groceries';
import { CreateStarterGroceryAislesUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';
import { toGroceryAisleListResponse } from '../mappers';

// R9, decision 0078: the starter aisles and products of a couple without aisles, idempotent; answers the aisles either way.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class CreateStarterGroceryAislesController {
    constructor(
        private readonly createStarterGroceryAislesUseCase: CreateStarterGroceryAislesUseCase,
    ) {}

    @Post(ApiRouterEnum.GROCERY_AISLE_STARTER_CREATE)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(GroceryAisleListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<GroceryAisleListResponse> {
        return toGroceryAisleListResponse(
            await this.createStarterGroceryAislesUseCase.execute(couple),
        );
    }
}
