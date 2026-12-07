import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type OutingLinkPreviewResponse,
    OutingLinkPreviewResponseSchema,
    type PreviewOutingLinkRequest,
    PreviewOutingLinkRequestSchema,
} from '@cocooning/couple-contract/outings';
import { PreviewOutingLinkUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import { OutingsCoupleGuard } from '../couple';

// R6: « Remplir » reads the page of a link and saves nothing; the route still needs a formed couple.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class PreviewOutingLinkController {
    constructor(private readonly useCase: PreviewOutingLinkUseCase) {}

    @Post(ApiRouterEnum.OUTING_LINK_PREVIEW)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(OutingLinkPreviewResponseSchema))
    async handle(
        @Body(new ZodValidationPipe(PreviewOutingLinkRequestSchema))
        request: PreviewOutingLinkRequest,
    ): Promise<OutingLinkPreviewResponse> {
        return this.useCase.execute(request);
    }
}
