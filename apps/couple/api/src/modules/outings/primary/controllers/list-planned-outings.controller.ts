import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import {
    type OutingListResponse,
    OutingListResponseSchema,
} from '@cocooning/couple-contract/outings';
import { ListPlannedOutingsUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingListResponse } from '../mappers';

// R1: the dates to do the partner sees, shared and their own private ones.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class ListPlannedOutingsController {
    constructor(
        private readonly listPlannedOutingsUseCase: ListPlannedOutingsUseCase,
    ) {}

    @Get(ApiRouterEnum.OUTING_LIST)
    @UseInterceptors(ZodResponse(OutingListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<OutingListResponse> {
        return toOutingListResponse(
            await this.listPlannedOutingsUseCase.execute(couple),
        );
    }
}
