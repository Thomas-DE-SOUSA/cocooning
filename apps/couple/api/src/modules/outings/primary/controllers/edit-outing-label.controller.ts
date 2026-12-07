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
    type EditOutingLabelRequest,
    EditOutingLabelRequestSchema,
    type OutingLabelParamsRequest,
    OutingLabelParamsRequestSchema,
    type OutingLabelResponse,
    OutingLabelResponseSchema,
} from '@cocooning/couple-contract/outings';
import { EditOutingLabelUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingLabelResponse } from '../mappers';

// R7: either partner renames and recolours a date label.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class EditOutingLabelController {
    constructor(
        private readonly editOutingLabelUseCase: EditOutingLabelUseCase,
    ) {}

    @Patch(ApiRouterEnum.OUTING_LABEL_EDIT)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(OutingLabelResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingLabelParamsRequestSchema))
        params: OutingLabelParamsRequest,
        @Body(new ZodValidationPipe(EditOutingLabelRequestSchema))
        request: EditOutingLabelRequest,
    ): Promise<OutingLabelResponse> {
        return toOutingLabelResponse(
            await this.editOutingLabelUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
