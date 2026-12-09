import {
    Body,
    Controller,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type CreateGroceryProductRequest,
    CreateGroceryProductRequestSchema,
    type GroceryProductResponse,
    GroceryProductResponseSchema,
} from '@cocooning/couple-contract/groceries';
import { CreateGroceryProductUseCase } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';
import { toGroceryProductResponse } from '../mappers';

// R6: a new product of the couple in its aisle, missing right away where it was typed.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class CreateGroceryProductController {
    constructor(
        private readonly createGroceryProductUseCase: CreateGroceryProductUseCase,
    ) {}

    @Post(ApiRouterEnum.GROCERY_PRODUCT_CREATE)
    @UseInterceptors(ZodResponse(GroceryProductResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(CreateGroceryProductRequestSchema))
        request: CreateGroceryProductRequest,
    ): Promise<GroceryProductResponse> {
        return toGroceryProductResponse(
            await this.createGroceryProductUseCase.execute(couple, request),
        );
    }
}
