import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type EditOutingMemoryRequest,
    EditOutingMemoryRequestSchema,
    type OutingMemoryParamsRequest,
    OutingMemoryParamsRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { EditOutingMemoryUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingResponse } from '../mappers';

// R12: the day and the word of a memory.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class EditOutingMemoryController {
    constructor(
        private readonly editOutingMemoryUseCase: EditOutingMemoryUseCase,
    ) {}

    @Patch(ApiRouterEnum.OUTING_MEMORY_EDIT)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(OutingResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingMemoryParamsRequestSchema))
        params: OutingMemoryParamsRequest,
        @Body(new ZodValidationPipe(EditOutingMemoryRequestSchema))
        request: EditOutingMemoryRequest,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.editOutingMemoryUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
