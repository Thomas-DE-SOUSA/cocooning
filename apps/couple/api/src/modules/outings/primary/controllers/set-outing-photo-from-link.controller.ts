import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Put,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type OutingParamsRequest,
    OutingParamsRequestSchema,
    type OutingResponse,
    OutingResponseSchema,
    type SetOutingPhotoFromLinkRequest,
    SetOutingPhotoFromLinkRequestSchema,
} from '@cocooning/couple-contract/outings';
import { SetOutingPhotoFromLinkUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingResponse } from '../mappers';

// R6, decision 0069: once the date is saved, the API downloads the image « Remplir » found and keeps it.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class SetOutingPhotoFromLinkController {
    constructor(private readonly useCase: SetOutingPhotoFromLinkUseCase) {}

    @Put(ApiRouterEnum.OUTING_PHOTO_FROM_LINK)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(OutingResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(OutingParamsRequestSchema))
        params: OutingParamsRequest,
        @Body(new ZodValidationPipe(SetOutingPhotoFromLinkRequestSchema))
        request: SetOutingPhotoFromLinkRequest,
    ): Promise<OutingResponse> {
        return toOutingResponse(
            await this.useCase.execute(couple, { ...params, ...request }),
        );
    }
}
