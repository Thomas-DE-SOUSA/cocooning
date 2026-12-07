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
    type OutingParamsRequest,
    OutingParamsRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { SetOutingPhotoUseCase } from '@cocooning/couple-server-business-logic/outings';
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

// R1, R3: a photo of the phone for a date the partner sees, sent as multipart/form-data in OUTING_PHOTO_FORM_FIELD.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class UploadOutingPhotoController {
    constructor(private readonly useCase: SetOutingPhotoUseCase) {}

    @Put(ApiRouterEnum.OUTING_PHOTO_UPLOAD)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(
        ZodResponse(OutingResponseSchema),
        OutingPhotoTooLargeInterceptor,
        OutingPhotoFileInterceptor,
    )
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
        @UploadedFile(UploadedOutingPhotoPipe) content: Uint8Array,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.useCase.execute(couple, { ...params, content }),
        );
    }
}
