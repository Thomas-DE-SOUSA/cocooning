import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { GroceryMissingProductRepository } from '../../domain/ports/grocery-missing-product.repository';
import {
    type GroceryListSummaryView,
    toGroceryListSummaryViews,
} from '../mappers/grocery-list-summary-view.mapper';

// Decision 0077: how many products are missing in « Chez nous » and in my « Chez moi », never in the other's.
export class GetGroceryListSummaryUseCase {
    constructor(
        private readonly missingProductRepository: GroceryMissingProductRepository,
    ) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<GroceryListSummaryView>> {
        const counts = await this.missingProductRepository.countMissing(
            context.coupleId,
            context.userId,
        );
        return toGroceryListSummaryViews(counts);
    }
}
