import {
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type OutingParamsRequest,
    OutingParamsRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { MakeOutingPrivateUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingResponse } from '../mappers';

// R2: only the author takes a shared date back to « Mes dates ».
@Controller()
@UseGuards(OutingsCoupleGuard)
export class MakeOutingPrivateController {
    constructor(
        private readonly makeOutingPrivateUseCase: MakeOutingPrivateUseCase,
    ) {}

    @Post(ApiRouterEnum.OUTING_MAKE_PRIVATE)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(OutingResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.makeOutingPrivateUseCase.execute(couple, params),
        );
    }
}
