import {
    Body,
    Controller,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type CreateOutingLabelRequest,
    CreateOutingLabelRequestSchema,
    type OutingLabelResponse,
    OutingLabelResponseSchema,
} from '@cocooning/couple-contract/outings';
import { CreateOutingLabelUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingLabelResponse } from '../mappers';

// R7: a new date label of the couple, within OUTING_LABEL_MAX_COUNT.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class CreateOutingLabelController {
    constructor(
        private readonly createOutingLabelUseCase: CreateOutingLabelUseCase,
    ) {}

    @Post(ApiRouterEnum.OUTING_LABEL_CREATE)
    @UseInterceptors(ZodResponse(OutingLabelResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(CreateOutingLabelRequestSchema))
        request: CreateOutingLabelRequest,
    ): Promise<OutingLabelResponse> {
        return toOutingLabelResponse(
            await this.createOutingLabelUseCase.execute(couple, request),
        );
    }
}
