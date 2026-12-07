import {
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Put,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type OutingMemoryParamsRequest,
    OutingMemoryParamsRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { SetOutingMemoryPhotoUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingResponse } from '../mappers';
import {
    OutingPhotoFileInterceptor,
    OutingPhotoTooLargeInterceptor,
    UploadedOutingPhotoPipe,
} from '../upload';

// R12: a photo of the phone for a memory, sent as multipart/form-data in OUTING_PHOTO_FORM_FIELD.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class UploadOutingMemoryPhotoController {
    constructor(private readonly useCase: SetOutingMemoryPhotoUseCase) {}

    @Put(ApiRouterEnum.OUTING_MEMORY_PHOTO_UPLOAD)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(
        ZodResponse(OutingResponseSchema),
        OutingPhotoTooLargeInterceptor,
        OutingPhotoFileInterceptor,
    )
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingMemoryParamsRequestSchema))
        params: OutingMemoryParamsRequest,
        @UploadedFile(UploadedOutingPhotoPipe) content: Uint8Array,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.useCase.execute(couple, { ...params, content }),
        );
    }
}
