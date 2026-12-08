import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type CalendarTaskListResponse,
    CalendarTaskListResponseSchema,
} from '@cocooning/couple-contract/agenda';
import { ListCalendarTasksUseCase } from '@cocooning/couple-server-business-logic/agenda';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { AgendaCoupleGuard, CurrentCouple } from '../couple';
import { toCalendarTaskListResponse } from '../mappers';

// R16, R20: the tasks the partner sees, in creation order, with their recent completions.
@Controller()
@UseGuards(AgendaCoupleGuard)
export class ListCalendarTasksController {
    constructor(
        private readonly listCalendarTasksUseCase: ListCalendarTasksUseCase,
    ) {}

    @Get(ApiRouterEnum.CALENDAR_TASK_LIST)
    @UseInterceptors(ZodResponse(CalendarTaskListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<CalendarTaskListResponse> {
        return toCalendarTaskListResponse(
            await this.listCalendarTasksUseCase.execute(couple),
        );
    }
}
