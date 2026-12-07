import {
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type OutingLabelListResponse,
    OutingLabelListResponseSchema,
} from '@cocooning/couple-contract/outings';
import { CreateStarterOutingLabelsUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodResponse } from '@cocooning/server-infrastructure/nest';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CurrentCouple, OutingsCoupleGuard } from '../couple';
import { toOutingLabelListResponse } from '../mappers';

// R7, decision 0069: the starter labels of a couple without labels, idempotent; answers the labels either way.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class CreateStarterOutingLabelsController {
    constructor(
        private readonly createStarterOutingLabelsUseCase: CreateStarterOutingLabelsUseCase,
    ) {}

    @Post(ApiRouterEnum.OUTING_LABEL_STARTER_CREATE)
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(ZodResponse(OutingLabelListResponseSchema))
    async handle(
        @CurrentCouple() couple: ExecutionContext,
    ): Promise<OutingLabelListResponse> {
        return toOutingLabelListResponse(
            await this.createStarterOutingLabelsUseCase.execute(couple),
        );
    }
}
