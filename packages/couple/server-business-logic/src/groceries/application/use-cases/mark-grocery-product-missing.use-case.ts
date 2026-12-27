import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { changeOfList } from '../../domain/models/grocery-change';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryMissingProductRepository } from '../../domain/ports/grocery-missing-product.repository';
import type { GroceryProductPreconditionService } from '../../domain/services/grocery-product-precondition.service';
import type { GroceriesExecutionContext } from '../../domain/models/groceries-execution-context';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';

export type MarkGroceryProductMissingCommand = {
    readonly kind: GroceryListKind;
    readonly productId: string;
};

// R2: « il manque » in one list, idempotent; a product already missing keeps who marked it first, and tells nobody again.
export class MarkGroceryProductMissingUseCase {
    constructor(
        private readonly missingProductRepository: GroceryMissingProductRepository,
        private readonly productPreconditionService: GroceryProductPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: GroceriesExecutionContext,
        command: MarkGroceryProductMissingCommand,
    ): Promise<void> {
        const product = await this.productPreconditionService.loadProduct(
            context,
            command.productId,
        );
        const list = GroceryList.of(command.kind, context);
        const now = this.dateTimeProvider.now();
        product.markMissingIn(context.userId, list, now);
        await this.missingProductRepository.mark(
            context.coupleId,
            [list],
            {
                productId: product.id.getValue(),
                markedBy: context.userId,
                markedAt: now,
            },
            product.getDomainEvents(),
        );
        this.liveNotifier.notify([
            changeOfList(context, list, product.id.getValue()),
        ]);
    }
}
