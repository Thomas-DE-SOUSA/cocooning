import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type {
    DateTimeProvider,
    UnitOfWork,
} from '@cocooning/shared-kernel/ports';
import type { GroceryAisleRepository } from '../../domain/ports/grocery-aisle.repository';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryProductRepository } from '../../domain/ports/grocery-product.repository';
import type { StarterGroceryAislesService } from '../../domain/services/starter-grocery-aisles.service';
import {
    type GroceryAisleView,
    toGroceryAisleViews,
} from '../mappers/grocery-aisle-view.mapper';

// R9, decision 0078: the starter aisles and products of a couple formed after the migration, in one transaction,
// idempotent; answers the aisles of the couple either way. Stands in for a reaction to the pairing of the couple.
export class CreateStarterGroceryAislesUseCase {
    constructor(
        private readonly aisleRepository: GroceryAisleRepository,
        private readonly productRepository: GroceryProductRepository,
        private readonly starterGroceryAislesService: StarterGroceryAislesService,
        private readonly unitOfWork: UnitOfWork,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<GroceryAisleView>> {
        const created =
            await this.starterGroceryAislesService.missingStarterSet(
                context,
                this.dateTimeProvider.now(),
            );
        await this.unitOfWork.run(async () => {
            await this.aisleRepository.saveAll(created.aisles);
            await this.productRepository.saveAll(created.products);
        });
        this.liveNotifier.notify(created.changes);
        const aisles = await this.aisleRepository.findAll(context.coupleId);
        return toGroceryAisleViews(aisles);
    }
}
