import {
    Body,
    Controller,
    Param,
    Put,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type GroceryAisleParamsRequest,
    GroceryAisleParamsRequestSchema,
    type GroceryAisleResponse,
    GroceryAisleResponseSchema,
    type RenameGroceryAisleRequest,
    RenameGroceryAisleRequestSchema,
} from '@cocooning/couple-contract/groceries';
import { RenameGroceryAisleUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';
import { toGroceryAisleResponse } from '../mappers';

// R8: rename an aisle. Registered after ReorderGroceryAislesController: /grocery-aisles/order is not an aisle.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class RenameGroceryAisleController {
    constructor(
        private readonly renameGroceryAisleUseCase: RenameGroceryAisleUseCase,
    ) {}

    @Put(ApiRouterEnum.GROCERY_AISLE_RENAME)
    @UseInterceptors(ZodResponse(GroceryAisleResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(GroceryAisleParamsRequestSchema))
        params: GroceryAisleParamsRequest,
        @Body(new ZodValidationPipe(RenameGroceryAisleRequestSchema))
        request: RenameGroceryAisleRequest,
    ): Promise<GroceryAisleResponse> {
        return toGroceryAisleResponse(
            await this.renameGroceryAisleUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
