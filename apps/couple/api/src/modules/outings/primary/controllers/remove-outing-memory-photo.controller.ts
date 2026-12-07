import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type OutingMemoryParamsRequest,
    OutingMemoryParamsRequestSchema,
} from '@cocooning/couple-contract/outings';
import { RemoveOutingMemoryPhotoUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';

// R12: whoever sees the date removes the photo of one of its memories, and its file.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class RemoveOutingMemoryPhotoController {
    constructor(private readonly useCase: RemoveOutingMemoryPhotoUseCase) {}

    @Delete(ApiRouterEnum.OUTING_MEMORY_PHOTO_REMOVE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingMemoryParamsRequestSchema))
        params: OutingMemoryParamsRequest,
    ): Promise<void> {
        await this.useCase.execute(couple, params);
    }
}
