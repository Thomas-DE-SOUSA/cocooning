import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Put,
    UseInterceptors,
} from '@nestjs/common';
import {
    type ChangePasswordRequest,
    ChangePasswordRequestSchema,
    type ChangePasswordResponse,
    ChangePasswordResponseSchema,
} from '@cocooning/couple-contract/authentication';
import { ChangePasswordUseCase } from '@cocooning/couple-server-business-logic/authentication';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { PartnerContext } from '@cocooning/shared-kernel/domain';
import { CurrentPartner } from '../../current-partner.decorator';
import { toSignInResponse } from '../mappers';

// The new token goes back in the body, as at sign-in: the PWA server action replaces the cookie (R8, decision 0034).
@Controller()
export class ChangePasswordController {
    constructor(
        private readonly changePasswordUseCase: ChangePasswordUseCase,
    ) {}

    @Put(ApiRouterEnum.ACCOUNT_PASSWORD_CHANGE)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(ChangePasswordResponseSchema))
    async handle(
        @CurrentPartner() partner: PartnerContext,
        @Body(new ZodValidationPipe(ChangePasswordRequestSchema))
        request: ChangePasswordRequest,
    ): Promise<ChangePasswordResponse> {
        return toSignInResponse(
            await this.changePasswordUseCase.execute(partner, request),
        );
    }
}
