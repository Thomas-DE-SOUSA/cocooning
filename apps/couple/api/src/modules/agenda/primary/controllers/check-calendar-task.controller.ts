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
    type CalendarTaskCompletionParamsRequest,
    CalendarTaskCompletionParamsRequestSchema,
    type CalendarTaskResponse,
    CalendarTaskResponseSchema,
    type CheckCalendarTaskRequest,
    CheckCalendarTaskRequestSchema,
} from '@cocooning/couple-contract/agenda';
import { CheckCalendarTaskUseCase } from '@cocooning/couple-server-business-logic/agenda';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { AgendaCoupleGuard, CurrentCouple } from '../couple';
import { toCalendarTaskResponse } from '../mappers';

// R17, R18: either partner checks an occurrence; a PUT, checking it again changes nothing.
@Controller()
@UseGuards(AgendaCoupleGuard)
export class CheckCalendarTaskController {
    constructor(
        private readonly checkCalendarTaskUseCase: CheckCalendarTaskUseCase,
    ) {}

    @Put(ApiRouterEnum.CALENDAR_TASK_CHECK)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(CalendarTaskResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(CalendarTaskCompletionParamsRequestSchema))
        params: CalendarTaskCompletionParamsRequest,
        @Body(new ZodValidationPipe(CheckCalendarTaskRequestSchema))
        request: CheckCalendarTaskRequest,
    ): Promise<CalendarTaskResponse> {
        return toCalendarTaskResponse(
            await this.checkCalendarTaskUseCase.execute(couple, {
                ...params,
                ...request,
            }),
        );
    }
}
