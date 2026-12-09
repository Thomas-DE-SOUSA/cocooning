import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import { changeOfEveryList } from '../../domain/models/grocery-change';
import type { GroceryAisleRepository } from '../../domain/ports/grocery-aisle.repository';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryAislePreconditionService } from '../../domain/services/grocery-aisle-precondition.service';
import { GroceryAisleName } from '../../domain/value-objects/grocery-aisle-name.vo';
import {
    type GroceryAisleView,
    toGroceryAisleView,
} from '../mappers/grocery-aisle-view.mapper';

export type CreateGroceryAisleCommand = {
    readonly name: string;
};

// R8: either partner adds an aisle, last in the order of the shop, within GROCERY_AISLE_MAX_COUNT.
export class CreateGroceryAisleUseCase {
    constructor(
        private readonly aisleRepository: GroceryAisleRepository,
        private readonly aislePreconditionService: GroceryAislePreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: ExecutionContext,
        command: CreateGroceryAisleCommand,
    ): Promise<GroceryAisleView> {
        const position =
            await this.aislePreconditionService.nextAislePosition(context);
        const aisle = GroceryAisle.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name: GroceryAisleName.create(command.name),
                position,
            },
            this.dateTimeProvider.now(),
        );
        await this.aisleRepository.save(aisle);
        this.liveNotifier.notify([changeOfEveryList(context, null)]);
        return toGroceryAisleView(aisle);
    }
}
