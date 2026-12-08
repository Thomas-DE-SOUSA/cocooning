import {
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    type CalendarTaskParamsRequest,
    CalendarTaskParamsRequestSchema,
} from '@cocooning/couple-contract/agenda';
import { DeleteCalendarTaskUseCase } from '@cocooning/couple-server-business-logic/agenda';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { AgendaCoupleGuard, CurrentCouple } from '../couple';

// R19: either partner deletes a task they see, softly.
@Controller()
@UseGuards(AgendaCoupleGuard)
export class DeleteCalendarTaskController {
    constructor(
        private readonly deleteCalendarTaskUseCase: DeleteCalendarTaskUseCase,
    ) {}

    @Delete(ApiRouterEnum.CALENDAR_TASK_DELETE)
    @HttpCode(HttpStatus.NO_CONTENT)
    async handle(
        @CurrentCouple() couple: ExecutionContext,
        @Param(new ZodValidationPipe(CalendarTaskParamsRequestSchema))
        params: CalendarTaskParamsRequest,
    ): Promise<void> {
        await this.deleteCalendarTaskUseCase.execute(couple, params);
    }
}
