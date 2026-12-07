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
    type EditOutingRequest,
    EditOutingRequestSchema,
    type OutingParamsRequest,
    OutingParamsRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { EditOutingUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingResponse } from '../mappers';

// R1: whoever sees the date edits it; the area is computed again (R10).
@Controller()
@UseGuards(OutingsCoupleGuard)
export class EditOutingController {
    constructor(private readonly editOutingUseCase: EditOutingUseCase) {}

    @Patch(ApiRouterEnum.OUTING_EDIT)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(OutingResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
        @Body(new ZodValidationPipe(EditOutingRequestSchema))
        request: EditOutingRequest,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.editOutingUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
