import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingLabelRepository } from '../../domain/ports/outing-label.repository';
import type { StarterOutingLabelsService } from '../../domain/services/starter-outing-labels.service';
import {
    type OutingLabelView,
    toOutingLabelViews,
} from '../mappers/outing-label-view.mapper';

// R7, decision 0069: the five starter labels of a couple formed after the migration, idempotent; answers the
// couple's labels either way. Stands in for a reaction to CouplePairedEvent, which no relay delivers to a context yet.
export class CreateStarterOutingLabelsUseCase {
    constructor(
        private readonly outingLabelRepository: OutingLabelRepository,
        private readonly starterOutingLabelsService: StarterOutingLabelsService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<OutingLabelView>> {
        const created = await this.starterOutingLabelsService.missingStarterSet(
            context,
            this.dateTimeProvider.now(),
        );
        await this.outingLabelRepository.saveAll(created);
        await this.eventPublishingService.publishAndClear(created);
        const labels = await this.outingLabelRepository.findAll(
            context.coupleId,
        );
        return toOutingLabelViews(labels);
    }
}
