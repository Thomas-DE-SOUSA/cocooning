import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { changeOfList } from '../../domain/models/grocery-change';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryMissingProductRepository } from '../../domain/ports/grocery-missing-product.repository';
import type { GroceryProductPreconditionService } from '../../domain/services/grocery-product-precondition.service';
import type { GroceriesExecutionContext } from '../../domain/models/groceries-execution-context';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';

export type UnmarkGroceryProductMissingCommand = {
    readonly kind: GroceryListKind;
    readonly productId: string;
};

// R2: « on l'a » in one list, idempotent; the product stays in the list, struck through.
export class UnmarkGroceryProductMissingUseCase {
    constructor(
        private readonly missingProductRepository: GroceryMissingProductRepository,
        private readonly productPreconditionService: GroceryProductPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: GroceriesExecutionContext,
        command: UnmarkGroceryProductMissingCommand,
    ): Promise<void> {
        const product = await this.productPreconditionService.loadProduct(
            context,
            command.productId,
        );
        const list = GroceryList.of(command.kind, context);
        product.unmarkMissingIn(
            context.userId,
            list,
            this.dateTimeProvider.now(),
        );
        await this.missingProductRepository.unmark(
            context.coupleId,
            list,
            product.id.getValue(),
            product.getDomainEvents(),
        );
        this.liveNotifier.notify([
            changeOfList(context, list, product.id.getValue()),
        ]);
    }
}
