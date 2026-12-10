import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { changeOfEveryList } from '../../domain/models/grocery-change';
import type { GroceryAisleRepository } from '../../domain/ports/grocery-aisle.repository';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryAislePreconditionService } from '../../domain/services/grocery-aisle-precondition.service';
import { GroceryAisleName } from '../../domain/value-objects/grocery-aisle-name.vo';
import {
    type GroceryAisleView,
    toGroceryAisleView,
} from '../mappers/grocery-aisle-view.mapper';

export type RenameGroceryAisleCommand = {
    readonly aisleId: string;
    readonly name: string;
};

// R8: either partner renames an aisle of the couple.
export class RenameGroceryAisleUseCase {
    constructor(
        private readonly aisleRepository: GroceryAisleRepository,
        private readonly aislePreconditionService: GroceryAislePreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: ExecutionContext,
        command: RenameGroceryAisleCommand,
    ): Promise<GroceryAisleView> {
        const aisle = await this.aislePreconditionService.loadAisle(
            context,
            command.aisleId,
        );
        aisle.rename(
            context.userId,
            GroceryAisleName.create(command.name),
            this.dateTimeProvider.now(),
        );
        await this.aisleRepository.save(aisle);
        this.liveNotifier.notify([changeOfEveryList(context, null)]);
        return toGroceryAisleView(aisle);
    }
}
