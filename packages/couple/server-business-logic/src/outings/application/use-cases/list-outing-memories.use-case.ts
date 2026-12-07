import { OutingStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import { type OutingView, toOutingViews } from '../mappers/outing-view.mapper';

// R12: « Souvenirs », the done dates with their memories, the most recent memory first.
export class ListOutingMemoriesUseCase {
    constructor(private readonly outingRepository: OutingRepository) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<OutingView>> {
        const outings = await this.outingRepository.findVisibleByStatus(
            context.coupleId,
            context.userId,
            OutingStatusEnum.DONE,
        );
        return toOutingViews(outings, context.userId);
    }
}
