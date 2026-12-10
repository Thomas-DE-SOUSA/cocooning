import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { groceryAislesReorderedEventOf } from '../../domain/models/grocery-aisles-order';
import { changeOfEveryList } from '../../domain/models/grocery-change';
import type { GroceryAisleRepository } from '../../domain/ports/grocery-aisle.repository';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryAislePreconditionService } from '../../domain/services/grocery-aisle-precondition.service';
import {
    type GroceryAisleView,
    toGroceryAisleViews,
} from '../mappers/grocery-aisle-view.mapper';

export type ReorderGroceryAislesCommand = {
    readonly aisleIds: ReadonlyArray<string>;
};

// R8: either partner drags the aisles into the order of the shop; the whole order is sent, the last one wins.
export class ReorderGroceryAislesUseCase {
    constructor(
        private readonly aisleRepository: GroceryAisleRepository,
        private readonly aislePreconditionService: GroceryAislePreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: ExecutionContext,
        command: ReorderGroceryAislesCommand,
    ): Promise<ReadonlyArray<GroceryAisleView>> {
        await this.aislePreconditionService.ensureCompleteOrder(
            context,
            command.aisleIds,
        );
        await this.aisleRepository.reorder(context.coupleId, command.aisleIds, [
            groceryAislesReorderedEventOf(context, this.dateTimeProvider.now()),
        ]);
        this.liveNotifier.notify([changeOfEveryList(context, null)]);
        const aisles = await this.aisleRepository.findAll(context.coupleId);
        return toGroceryAisleViews(aisles);
    }
}
