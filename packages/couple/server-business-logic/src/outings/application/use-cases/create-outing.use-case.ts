import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { Outing } from '../../domain/models/outing.aggregate';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingLabelPreconditionService } from '../../domain/services/outing-label-precondition.service';
import {
    type OutingDetailsInput,
    createOutingDetails,
} from '../../domain/value-objects/outing-details';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';
import type { OutingPositionLookupService } from '../services/outing-position-lookup.service';

export type CreateOutingCommand = OutingDetailsInput & {
    readonly visibility: OutingVisibility;
};

// R1, R3, R15: a partner adds a date « Pour nous deux » or « Rien que pour moi », with a label of the couple.
export class CreateOutingUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingLabelPreconditionService: OutingLabelPreconditionService,
        private readonly outingPositionLookupService: OutingPositionLookupService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: CreateOutingCommand,
    ): Promise<OutingView> {
        const label = await this.outingLabelPreconditionService.loadOutingLabel(
            context,
            command.labelId,
        );
        const details = createOutingDetails(command, label.kind);
        const outing = Outing.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                details,
                visibility: command.visibility,
            },
            this.dateTimeProvider.now(),
        );
        await this.outingPositionLookupService.locate(outing);
        await this.outingRepository.save(outing);
        await this.eventPublishingService.publishAndClear([outing]);
        return toOutingView(outing, context.userId);
    }
}
