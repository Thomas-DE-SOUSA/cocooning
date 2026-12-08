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
    type CalendarTaskParamsRequest,
    CalendarTaskParamsRequestSchema,
    type CalendarTaskResponse,
    CalendarTaskResponseSchema,
    type EditCalendarTaskRequest,
    EditCalendarTaskRequestSchema,
} from '@cocooning/couple-contract/agenda';
import { EditCalendarTaskUseCase } from '@cocooning/couple-server-business-logic/agenda';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { AgendaCoupleGuard, CurrentCouple } from '../couple';
import { toCalendarTaskResponse } from '../mappers';

// R19: either partner edits a task they see; every field is sent again.
@Controller()
@UseGuards(AgendaCoupleGuard)
export class EditCalendarTaskController {
    constructor(
        private readonly editCalendarTaskUseCase: EditCalendarTaskUseCase,
    ) {}

    @Put(ApiRouterEnum.CALENDAR_TASK_EDIT)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(CalendarTaskResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(CalendarTaskParamsRequestSchema))
        params: CalendarTaskParamsRequest,
        @Body(new ZodValidationPipe(EditCalendarTaskRequestSchema))
        request: EditCalendarTaskRequest,
    ): Promise<CalendarTaskResponse> {
        return toCalendarTaskResponse(
            await this.editCalendarTaskUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
