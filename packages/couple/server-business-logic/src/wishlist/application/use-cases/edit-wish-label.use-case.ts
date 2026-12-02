import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishLabelRepository } from '../../domain/ports/wish-label.repository';
import type { WishLabelPreconditionService } from '../../domain/services/wish-label-precondition.service';
import { WishLabelName } from '../../domain/value-objects/wish-label-name.vo';
import {
    type WishLabelView,
    toWishLabelView,
} from '../mappers/wish-label-view.mapper';

export type EditWishLabelCommand = {
    readonly wishLabelId: string;
    readonly name: string;
    readonly color: LabelColor;
};

// R6: either partner renames and recolours a label of the couple.
export class EditWishLabelUseCase {
    constructor(
        private readonly wishLabelRepository: WishLabelRepository,
        private readonly wishLabelPreconditionService: WishLabelPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: EditWishLabelCommand,
    ): Promise<WishLabelView> {
        const label = await this.wishLabelPreconditionService.loadWishLabel(
            context,
            command.wishLabelId,
        );
        const name = WishLabelName.create(command.name);
        label.edit(
            context.userId,
            name,
            command.color,
            this.dateTimeProvider.now(),
        );
        await this.wishLabelRepository.save(label);
        await this.eventPublishingService.publishAndClear([label]);
        return toWishLabelView(label);
    }
}
