import { OutingStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import { type OutingView, toOutingViews } from '../mappers/outing-view.mapper';

// R1: the dates to do that the reader sees, « Nos dates » and « Mes dates » together, the newest first; the client
// splits them by visibility.
export class ListPlannedOutingsUseCase {
    constructor(private readonly outingRepository: OutingRepository) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<OutingView>> {
        const outings = await this.outingRepository.findVisibleByStatus(
            context.coupleId,
            context.userId,
            OutingStatusEnum.PLANNED,
        );
        return toOutingViews(outings, context.userId);
    }
}
