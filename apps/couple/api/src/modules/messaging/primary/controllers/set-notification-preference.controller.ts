import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Put,
    UseGuards,
} from '@nestjs/common';
import {
    type NotificationPreferenceParamsRequest,
    NotificationPreferenceParamsRequestSchema,
    type SetNotificationPreferenceRequest,
    SetNotificationPreferenceRequestSchema,
} from '@cocooning/couple-contract/messaging';
import { SetNotificationPreferenceUseCase } from '@cocooning/couple-server-business-logic/messaging';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, MessagingCoupleGuard } from '../couple';

// R18: PUT, idempotent; only the caller's own setting, the partner comes from the session.
@Controller()
@UseGuards(MessagingCoupleGuard)
export class SetNotificationPreferenceController {
    constructor(
        private readonly setNotificationPreferenceUseCase: SetNotificationPreferenceUseCase,
    ) {}

    @Put(ApiRouterEnum.NOTIFICATION_PREFERENCE_SET)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(NotificationPreferenceParamsRequestSchema))
        params: NotificationPreferenceParamsRequest,
        @Body(new ZodValidationPipe(SetNotificationPreferenceRequestSchema))
        request: SetNotificationPreferenceRequest,
    ): Promise<void> {
        await this.setNotificationPreferenceUseCase.execute(couple, {
            category: params.category,
            enabled: request.enabled,
        });
    }
}
