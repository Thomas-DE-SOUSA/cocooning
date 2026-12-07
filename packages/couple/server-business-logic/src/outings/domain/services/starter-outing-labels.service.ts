import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { OutingLabel } from '../models/outing-label.aggregate';
import type { OutingLabelRepository } from '../ports/outing-label.repository';

export class StarterOutingLabelsService {
    constructor(
        private readonly outingLabelRepository: OutingLabelRepository,
    ) {}

    // R7, decision 0069: the starter set for a couple that has no label yet, nothing otherwise; the Restaurant is never
    // deleted (R8), so a couple that ever had its set always has a label.
    async missingStarterSet(
        context: ExecutionContext,
        now: Date,
    ): Promise<ReadonlyArray<OutingLabel>> {
        const count = await this.outingLabelRepository.countLive(
            context.coupleId,
        );
        if (count > 0) return [];
        return OutingLabel.createStarterSet(
            context.coupleId,
            context.userId,
            now,
        );
    }
}
