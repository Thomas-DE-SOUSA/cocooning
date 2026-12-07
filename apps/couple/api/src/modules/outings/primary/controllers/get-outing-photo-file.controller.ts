import {
    Controller,
    Get,
    Param,
    type StreamableFile,
    UseGuards,
} from '@nestjs/common';
import {
    type OutingParamsRequest,
    OutingParamsRequestSchema,
} from '@cocooning/couple-contract/outings';
import { GetOutingPhotoFileUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingPhotoFileResponse } from '../mappers';

// R1: the bytes of the photo of a date the reader sees; a private date of the other answers 404.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class GetOutingPhotoFileController {
    constructor(private readonly useCase: GetOutingPhotoFileUseCase) {}

    @Get(ApiRouterEnum.OUTING_PHOTO_FILE_GET)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
    ): Promise<StreamableFile> {
        return toOutingPhotoFileResponse(
            await this.useCase.execute(couple, params),
        );
    }
}
