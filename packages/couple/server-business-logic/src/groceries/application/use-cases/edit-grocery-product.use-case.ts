import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { changeOfEveryList } from '../../domain/models/grocery-change';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryProductRepository } from '../../domain/ports/grocery-product.repository';
import type { GroceryAislePreconditionService } from '../../domain/services/grocery-aisle-precondition.service';
import type { GroceryProductPreconditionService } from '../../domain/services/grocery-product-precondition.service';
import { GroceryProductName } from '../../domain/value-objects/grocery-product-name.vo';
import {
    type GroceryProductView,
    toGroceryProductView,
} from '../mappers/grocery-product-view.mapper';

export type EditGroceryProductCommand = {
    readonly productId: string;
    readonly name: string;
    readonly aisleId: string;
};

// R7: either partner renames a product or moves it to another aisle; whether it is missing does not change.
export class EditGroceryProductUseCase {
    constructor(
        private readonly productRepository: GroceryProductRepository,
        private readonly aislePreconditionService: GroceryAislePreconditionService,
        private readonly productPreconditionService: GroceryProductPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: ExecutionContext,
        command: EditGroceryProductCommand,
    ): Promise<GroceryProductView> {
        const product = await this.productPreconditionService.loadProduct(
            context,
            command.productId,
        );
        const name = GroceryProductName.create(command.name);
        await this.productPreconditionService.ensureNameFree(
            context,
            name,
            product.id.getValue(),
        );
        const aisle = await this.aislePreconditionService.loadAisle(
            context,
            command.aisleId,
        );
        product.edit(
            context.userId,
            name,
            aisle.id.getValue(),
            this.dateTimeProvider.now(),
        );
        await this.productRepository.save(product);
        this.liveNotifier.notify([
            changeOfEveryList(context, product.id.getValue()),
        ]);
        return toGroceryProductView(product);
    }
}
