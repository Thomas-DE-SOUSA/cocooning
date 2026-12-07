import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type MarkOutingDoneRequest,
    MarkOutingDoneRequestSchema,
    type OutingParamsRequest,
    OutingParamsRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { MarkOutingDoneUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingResponse } from '../mappers';

// R12, R13: « On l'a fait », a memory, and the date shared.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class MarkOutingDoneController {
    constructor(
        private readonly markOutingDoneUseCase: MarkOutingDoneUseCase,
    ) {}

    @Post(ApiRouterEnum.OUTING_MARK_DONE)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(OutingResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
        @Body(new ZodValidationPipe(MarkOutingDoneRequestSchema))
        request: MarkOutingDoneRequest,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.markOutingDoneUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
