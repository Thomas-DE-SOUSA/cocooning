import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type OutingLabelListResponse,
    OutingLabelListResponseSchema,
} from '@cocooning/couple-contract/outings';
import { ListOutingLabelsUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingLabelListResponse } from '../mappers';

// R7: the date labels of the couple, in creation order.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class ListOutingLabelsController {
    constructor(
        private readonly listOutingLabelsUseCase: ListOutingLabelsUseCase,
    ) {}

    @Get(ApiRouterEnum.OUTING_LABEL_LIST)
    @UseInterceptors(ZodResponse(OutingLabelListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<OutingLabelListResponse> {
        return toOutingLabelListResponse(
            await this.listOutingLabelsUseCase.execute(couple),
        );
    }
}
