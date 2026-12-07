import {
    Controller,
    Get,
    Param,
    type StreamableFile,
    UseGuards,
} from '@nestjs/common';
import {
    type OutingMemoryParamsRequest,
    OutingMemoryParamsRequestSchema,
} from '@cocooning/couple-contract/outings';
import { GetOutingMemoryPhotoFileUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingPhotoFileResponse } from '../mappers';

// R1, R12: the photo of a memory follows the visibility of its date.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class GetOutingMemoryPhotoFileController {
    constructor(private readonly useCase: GetOutingMemoryPhotoFileUseCase) {}

    @Get(ApiRouterEnum.OUTING_MEMORY_PHOTO_FILE_GET)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingMemoryParamsRequestSchema))
        params: OutingMemoryParamsRequest,
    ): Promise<StreamableFile> {
        return toOutingPhotoFileResponse(
            await this.useCase.execute(couple, params),
        );
    }
}
