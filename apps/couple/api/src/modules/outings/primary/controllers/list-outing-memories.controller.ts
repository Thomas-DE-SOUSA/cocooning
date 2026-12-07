import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type OutingListResponse,
    OutingListResponseSchema,
} from '@cocooning/couple-contract/outings';
import { ListOutingMemoriesUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingListResponse } from '../mappers';

// R12: « Souvenirs », the done dates, the most recent memory first.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class ListOutingMemoriesController {
    constructor(
        private readonly listOutingMemoriesUseCase: ListOutingMemoriesUseCase,
    ) {}

    @Get(ApiRouterEnum.OUTING_MEMORY_LIST)
    @UseInterceptors(ZodResponse(OutingListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<OutingListResponse> {
        return toOutingListResponse(
            await this.listOutingMemoriesUseCase.execute(couple),
        );
    }
}
