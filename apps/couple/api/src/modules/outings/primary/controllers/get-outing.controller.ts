import {
    Controller,
    Get,
    Param,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type OutingParamsRequest,
    OutingParamsRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { GetOutingUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingResponse } from '../mappers';

// R1: one date the partner sees; the other's private date is not found.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class GetOutingController {
    constructor(private readonly getOutingUseCase: GetOutingUseCase) {}

    @Get(ApiRouterEnum.OUTING_GET)
    @UseInterceptors(ZodResponse(OutingResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.getOutingUseCase.execute(couple, params),
        );
    }
}
