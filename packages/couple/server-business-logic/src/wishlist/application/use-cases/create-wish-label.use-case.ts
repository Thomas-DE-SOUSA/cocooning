import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { WishLabel } from '../../domain/models/wish-label.aggregate';
import type { WishLabelRepository } from '../../domain/ports/wish-label.repository';
import type { WishLabelPreconditionService } from '../../domain/services/wish-label-precondition.service';
import { WishLabelName } from '../../domain/value-objects/wish-label-name.vo';
import {
    type WishLabelView,
    toWishLabelView,
} from '../mappers/wish-label-view.mapper';

export type CreateWishLabelCommand = {
    readonly name: string;
    readonly color: LabelColor;
};

// R6: either partner adds a label to the couple's list, within WISH_LABEL_MAX_COUNT.
export class CreateWishLabelUseCase {
    constructor(
        private readonly wishLabelRepository: WishLabelRepository,
        private readonly wishLabelPreconditionService: WishLabelPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: CreateWishLabelCommand,
    ): Promise<WishLabelView> {
        await this.wishLabelPreconditionService.ensureLabelRoomLeft(context);
        const label = WishLabel.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name: WishLabelName.create(command.name),
                color: command.color,
            },
            this.dateTimeProvider.now(),
        );
        await this.wishLabelRepository.save(label);
        await this.eventPublishingService.publishAndClear([label]);
        return toWishLabelView(label);
    }
}
