import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { OutingLabel } from '../../domain/models/outing-label.aggregate';
import type { OutingLabelRepository } from '../../domain/ports/outing-label.repository';
import type { OutingLabelPreconditionService } from '../../domain/services/outing-label-precondition.service';
import { OutingLabelName } from '../../domain/value-objects/outing-label-name.vo';
import {
    type OutingLabelView,
    toOutingLabelView,
} from '../mappers/outing-label-view.mapper';

export type CreateOutingLabelCommand = {
    readonly name: string;
    readonly color: LabelColor;
};

// R7: either partner adds a label to the couple's list (« + Nouvelle »), within OUTING_LABEL_MAX_COUNT.
export class CreateOutingLabelUseCase {
    constructor(
        private readonly outingLabelRepository: OutingLabelRepository,
        private readonly outingLabelPreconditionService: OutingLabelPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: CreateOutingLabelCommand,
    ): Promise<OutingLabelView> {
        await this.outingLabelPreconditionService.ensureLabelRoomLeft(context);
        const label = OutingLabel.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name: OutingLabelName.create(command.name),
                color: command.color,
            },
            this.dateTimeProvider.now(),
        );
        await this.outingLabelRepository.save(label);
        await this.eventPublishingService.publishAndClear([label]);
        return toOutingLabelView(label);
    }
}
