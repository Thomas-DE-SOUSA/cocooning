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
    type PreviewWishLinkRequest,
    PreviewWishLinkRequestSchema,
    type WishLinkPreviewResponse,
    WishLinkPreviewResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { PreviewWishLinkUseCase } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import { WishlistCoupleGuard } from '../couple';

// R3: « Remplir » reads the page of a link and saves nothing; the route still needs a formed couple.
@Controller()
@UseGuards(WishlistCoupleGuard)
export class PreviewWishLinkController {
    constructor(
        private readonly previewWishLinkUseCase: PreviewWishLinkUseCase,
    ) {}

    @Post(ApiRouterEnum.WISH_LINK_PREVIEW)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(WishLinkPreviewResponseSchema))
    async handle(
        @Body(new ZodValidationPipe(PreviewWishLinkRequestSchema))
        request: PreviewWishLinkRequest,
    ): Promise<WishLinkPreviewResponse> {
        return this.previewWishLinkUseCase.execute(request);
    }
}
