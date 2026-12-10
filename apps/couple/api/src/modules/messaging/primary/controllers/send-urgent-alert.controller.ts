import {
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type UrgentAlertResponse,
    UrgentAlertResponseSchema,
} from '@cocooning/couple-contract/messaging';
import { SendUrgentAlertUseCase } from '@cocooning/couple-server-business-logic/messaging';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, MessagingCoupleGuard } from '../couple';

// R19, R20: no body, nothing created, so 200; the partner who alerts comes from the session.
@Controller()
@UseGuards(MessagingCoupleGuard)
export class SendUrgentAlertController {
    constructor(
        private readonly sendUrgentAlertUseCase: SendUrgentAlertUseCase,
    ) {}

    @Post(ApiRouterEnum.URGENT_ALERT_SEND)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(UrgentAlertResponseSchema))
    handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<UrgentAlertResponse> {
        return this.sendUrgentAlertUseCase.execute(couple);
    }
}
