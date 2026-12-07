import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingLabelRepository } from '../../domain/ports/outing-label.repository';
import {
    type OutingLabelView,
    toOutingLabelViews,
} from '../mappers/outing-label-view.mapper';

// R7: the live labels of the couple, in creation order.
export class ListOutingLabelsUseCase {
    constructor(
        private readonly outingLabelRepository: OutingLabelRepository,
    ) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<OutingLabelView>> {
        const labels = await this.outingLabelRepository.findAll(
            context.coupleId,
        );
        return toOutingLabelViews(labels);
    }
}
