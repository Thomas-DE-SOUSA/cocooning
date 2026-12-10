import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { changeOfEveryList } from '../../domain/models/grocery-change';
import type { GroceryAisleRepository } from '../../domain/ports/grocery-aisle.repository';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryAislePreconditionService } from '../../domain/services/grocery-aisle-precondition.service';

export type DeleteGroceryAisleCommand = {
    readonly aisleId: string;
};

// R8: an aisle without products is deleted; one with products is refused with their count.
export class DeleteGroceryAisleUseCase {
    constructor(
        private readonly aisleRepository: GroceryAisleRepository,
        private readonly aislePreconditionService: GroceryAislePreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: ExecutionContext,
        command: DeleteGroceryAisleCommand,
    ): Promise<void> {
        const aisle = await this.aislePreconditionService.loadAisle(
            context,
            command.aisleId,
        );
        await this.aislePreconditionService.ensureAisleEmpty(context, aisle);
        aisle.delete(context.userId, this.dateTimeProvider.now());
        await this.aisleRepository.delete(aisle);
        this.liveNotifier.notify([changeOfEveryList(context, null)]);
    }
}
