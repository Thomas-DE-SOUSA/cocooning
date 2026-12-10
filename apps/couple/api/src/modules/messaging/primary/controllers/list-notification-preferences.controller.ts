import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type NotificationPreferencesResponse,
    NotificationPreferencesResponseSchema,
} from '@cocooning/couple-contract/messaging';
import { ListNotificationPreferencesUseCase } from '@cocooning/couple-server-business-logic/messaging';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, MessagingCoupleGuard } from '../couple';
import { toNotificationPreferencesResponse } from '../mappers';

// R18: the caller's own six categories, never the other partner's.
@Controller()
@UseGuards(MessagingCoupleGuard)
export class ListNotificationPreferencesController {
    constructor(
        private readonly listNotificationPreferencesUseCase: ListNotificationPreferencesUseCase,
    ) {}

    @Get(ApiRouterEnum.NOTIFICATION_PREFERENCE_LIST)
    @UseInterceptors(ZodResponse(NotificationPreferencesResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<NotificationPreferencesResponse> {
        return toNotificationPreferencesResponse(
            await this.listNotificationPreferencesUseCase.execute(couple),
        );
    }
}
