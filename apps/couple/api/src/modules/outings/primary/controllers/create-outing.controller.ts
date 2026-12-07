import {
    Body,
    Controller,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type CreateOutingRequest,
    CreateOutingRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { CreateOutingUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingResponse } from '../mappers';

// R1, R3: a new date « Pour nous deux » or « Rien que pour moi ».
@Controller()
@UseGuards(OutingsCoupleGuard)
export class CreateOutingController {
    constructor(private readonly createOutingUseCase: CreateOutingUseCase) {}

    @Post(ApiRouterEnum.OUTING_CREATE)
    @UseInterceptors(ZodResponse(OutingResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(CreateOutingRequestSchema))
        request: CreateOutingRequest,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.createOutingUseCase.execute(couple, request),
        );
    }
}
