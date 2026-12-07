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
import { RemoveOutingPhotoUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';

// R1, R3: whoever sees the date removes its photo, and its file.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class RemoveOutingPhotoController {
    constructor(private readonly useCase: RemoveOutingPhotoUseCase) {}

    @Delete(ApiRouterEnum.OUTING_PHOTO_REMOVE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
    ): Promise<void> {
        await this.useCase.execute(couple, params);
    }
}
