import {
    Body,
    Controller,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type CreateGroceryAisleRequest,
    CreateGroceryAisleRequestSchema,
    type GroceryAisleResponse,
    GroceryAisleResponseSchema,
} from '@cocooning/couple-contract/groceries';
import { CreateGroceryAisleUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';
import { toGroceryAisleResponse } from '../mappers';

// R8: a new aisle, last in the order of the shop.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class CreateGroceryAisleController {
    constructor(
        private readonly createGroceryAisleUseCase: CreateGroceryAisleUseCase,
    ) {}

    @Post(ApiRouterEnum.GROCERY_AISLE_CREATE)
    @UseInterceptors(ZodResponse(GroceryAisleResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(CreateGroceryAisleRequestSchema))
        request: CreateGroceryAisleRequest,
    ): Promise<GroceryAisleResponse> {
        return toGroceryAisleResponse(
            await this.createGroceryAisleUseCase.execute(couple, request),
        );
    }
}
