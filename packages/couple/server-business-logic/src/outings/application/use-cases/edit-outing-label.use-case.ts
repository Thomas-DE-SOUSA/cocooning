import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingLabelRepository } from '../../domain/ports/outing-label.repository';
import type { OutingLabelPreconditionService } from '../../domain/services/outing-label-precondition.service';
import { OutingLabelName } from '../../domain/value-objects/outing-label-name.vo';
import {
    type OutingLabelView,
    toOutingLabelView,
} from '../mappers/outing-label-view.mapper';

export type EditOutingLabelCommand = {
    readonly outingLabelId: string;
    readonly name: string;
    readonly color: LabelColor;
};

// R7: either partner renames and recolours a label of the couple, the Restaurant too.
export class EditOutingLabelUseCase {
    constructor(
        private readonly outingLabelRepository: OutingLabelRepository,
        private readonly outingLabelPreconditionService: OutingLabelPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: EditOutingLabelCommand,
    ): Promise<OutingLabelView> {
        const label = await this.outingLabelPreconditionService.loadOutingLabel(
            context,
            command.outingLabelId,
        );
        const name = OutingLabelName.create(command.name);
        label.edit(
            context.userId,
            name,
            command.color,
            this.dateTimeProvider.now(),
        );
        await this.outingLabelRepository.save(label);
        await this.eventPublishingService.publishAndClear([label]);
        return toOutingLabelView(label);
    }
}
