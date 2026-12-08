import {
    Body,
    Controller,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type CalendarTaskResponse,
    CalendarTaskResponseSchema,
    type CreateCalendarTaskRequest,
    CreateCalendarTaskRequestSchema,
} from '@cocooning/couple-contract/agenda';
import { CreateCalendarTaskUseCase } from '@cocooning/couple-server-business-logic/agenda';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { AgendaCoupleGuard, CurrentCouple } from '../couple';
import { toCalendarTaskResponse } from '../mappers';

// R15, R20: a task of the couple, shared or kept for its author.
@Controller()
@UseGuards(AgendaCoupleGuard)
export class CreateCalendarTaskController {
    constructor(
        private readonly createCalendarTaskUseCase: CreateCalendarTaskUseCase,
    ) {}

    @Post(ApiRouterEnum.CALENDAR_TASK_CREATE)
    @UseInterceptors(ZodResponse(CalendarTaskResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Body(new ZodValidationPipe(CreateCalendarTaskRequestSchema))
        request: CreateCalendarTaskRequest,
    ): Promise<CalendarTaskResponse> {
        return toCalendarTaskResponse(
            await this.createCalendarTaskUseCase.execute(couple, request),
        );
    }
}
