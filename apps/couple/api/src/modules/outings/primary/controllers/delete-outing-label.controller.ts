import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type OutingLabelParamsRequest,
    OutingLabelParamsRequestSchema,
} from '@cocooning/couple-contract/outings';
import { DeleteOutingLabelUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';

// R8: a label no date carries, never the Restaurant.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class DeleteOutingLabelController {
    constructor(
        private readonly deleteOutingLabelUseCase: DeleteOutingLabelUseCase,
    ) {}

    @Delete(ApiRouterEnum.OUTING_LABEL_DELETE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingLabelParamsRequestSchema))
        params: OutingLabelParamsRequest,
    ): Promise<void> {
        await this.deleteOutingLabelUseCase.execute(couple, params);
    }
}
