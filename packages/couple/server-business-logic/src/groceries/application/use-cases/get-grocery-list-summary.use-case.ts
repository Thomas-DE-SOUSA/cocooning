import type { GroceriesExecutionContext } from '../../domain/models/groceries-execution-context';
import type { GroceryMissingProductRepository } from '../../domain/ports/grocery-missing-product.repository';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';
import {
    type GroceryListSummaryView,
    toGroceryListSummaryViews,
} from '../mappers/grocery-list-summary-view.mapper';

// Decisions 0077 and 0087: how many products are missing in my home, then in the other partner's.
export class GetGroceryListSummaryUseCase {
    constructor(
        private readonly missingProductRepository: GroceryMissingProductRepository,
    ) {}

    async execute(
        context: GroceriesExecutionContext,
    ): Promise<ReadonlyArray<GroceryListSummaryView>> {
        const counts = await this.missingProductRepository.countMissing(
            context.coupleId,
            GroceryList.homeOf(context.userId),
            GroceryList.homeOf(context.partnerId),
        );
        return toGroceryListSummaryViews(counts);
    }
}
