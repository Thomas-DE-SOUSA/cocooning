import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingLabelPreconditionService } from '../../domain/services/outing-label-precondition.service';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import {
    type OutingDetailsInput,
    createOutingDetails,
} from '../../domain/value-objects/outing-details';
import { keptOutingPlace } from '../../domain/services/outing-place.resolver';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';
import type { OutingPositionLookupService } from '../services/outing-position-lookup.service';

// Every detail is sent again: the form shows them all and returns them all; the area is computed again (R10).
export type EditOutingCommand = OutingDetailsInput & {
    readonly outingId: string;
};

// R1: whoever sees the date edits it. R15: a new address without a new place is looked up again.
export class EditOutingUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly outingLabelPreconditionService: OutingLabelPreconditionService,
        private readonly outingPositionLookupService: OutingPositionLookupService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: EditOutingCommand,
    ): Promise<OutingView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        const label = await this.outingLabelPreconditionService.loadOutingLabel(
            context,
            command.labelId,
        );
        const details = keptOutingPlace(
            createOutingDetails(command, label.kind),
            outing.toSnapshot(),
        );
        outing.edit(context.userId, details, this.dateTimeProvider.now());
        await this.outingPositionLookupService.locate(outing);
        await this.outingRepository.save(outing);
        await this.eventPublishingService.publishAndClear([outing]);
        return toOutingView(outing, context.userId);
    }
}
