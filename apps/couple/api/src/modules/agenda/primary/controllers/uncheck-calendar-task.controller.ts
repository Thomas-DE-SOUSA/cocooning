import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type CalendarTaskCompletionParamsRequest,
    CalendarTaskCompletionParamsRequestSchema,
} from '@cocooning/couple-contract/agenda';
import { UncheckCalendarTaskUseCase } from '@cocooning/couple-server-business-logic/agenda';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { AgendaCoupleGuard, CurrentCouple } from '../couple';

// R17: either partner unchecks an occurrence; one not checked stays as it is.
@Controller()
@UseGuards(AgendaCoupleGuard)
export class UncheckCalendarTaskController {
    constructor(
        private readonly uncheckCalendarTaskUseCase: UncheckCalendarTaskUseCase,
    ) {}

    @Delete(ApiRouterEnum.CALENDAR_TASK_UNCHECK)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(CalendarTaskCompletionParamsRequestSchema))
        params: CalendarTaskCompletionParamsRequest,
    ): Promise<void> {
        await this.uncheckCalendarTaskUseCase.execute(couple, params);
    }
}
