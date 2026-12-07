import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type OutingParamsRequest,
    OutingParamsRequestSchema,
} from '@cocooning/couple-contract/outings';
import { DeleteOutingUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';

// R1: whoever sees the date deletes it, with its memories.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class DeleteOutingController {
    constructor(private readonly deleteOutingUseCase: DeleteOutingUseCase) {}

    @Delete(ApiRouterEnum.OUTING_DELETE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
    ): Promise<void> {
        await this.deleteOutingUseCase.execute(couple, params);
    }
}
