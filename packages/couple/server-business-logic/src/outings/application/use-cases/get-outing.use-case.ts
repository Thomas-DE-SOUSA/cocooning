import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';

export type GetOutingCommand = {
    readonly outingId: string;
};

// R1: one date the reader sees.
export class GetOutingUseCase {
    constructor(
        private readonly outingPreconditionService: OutingPreconditionService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: GetOutingCommand,
    ): Promise<OutingView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        return toOutingView(outing, context.userId);
    }
}
