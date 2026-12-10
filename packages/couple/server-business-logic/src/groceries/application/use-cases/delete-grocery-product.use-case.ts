import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type {
    DateTimeProvider,
    UnitOfWork,
} from '@cocooning/shared-kernel/ports';
import { changeOfEveryList } from '../../domain/models/grocery-change';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryMissingProductRepository } from '../../domain/ports/grocery-missing-product.repository';
import type { GroceryProductRepository } from '../../domain/ports/grocery-product.repository';
import type { GroceryProductPreconditionService } from '../../domain/services/grocery-product-precondition.service';

export type DeleteGroceryProductCommand = {
    readonly productId: string;
};

// R7: deleting a product takes it out of the three lists, its rows « il manque » in the same transaction.
export class DeleteGroceryProductUseCase {
    constructor(
        private readonly productRepository: GroceryProductRepository,
        private readonly missingProductRepository: GroceryMissingProductRepository,
        private readonly productPreconditionService: GroceryProductPreconditionService,
        private readonly unitOfWork: UnitOfWork,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: ExecutionContext,
        command: DeleteGroceryProductCommand,
    ): Promise<void> {
        const product = await this.productPreconditionService.loadProduct(
            context,
            command.productId,
        );
        product.delete(context.userId, this.dateTimeProvider.now());
        await this.unitOfWork.run(async () => {
            await this.missingProductRepository.removeAllOf(
                context.coupleId,
                product.id.getValue(),
            );
            await this.productRepository.delete(product);
        });
        this.liveNotifier.notify([
            changeOfEveryList(context, product.id.getValue()),
        ]);
    }
}
