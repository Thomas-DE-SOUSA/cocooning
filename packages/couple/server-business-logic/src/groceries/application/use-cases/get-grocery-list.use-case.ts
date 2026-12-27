import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryAisleRepository } from '../../domain/ports/grocery-aisle.repository';
import type { GroceryMissingProductRepository } from '../../domain/ports/grocery-missing-product.repository';
import type { GroceryProductRepository } from '../../domain/ports/grocery-product.repository';
import type { GroceriesExecutionContext } from '../../domain/models/groceries-execution-context';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';
import {
    type GroceryListView,
    toGroceryListView,
} from '../mappers/grocery-list-view.mapper';

export type GetGroceryListCommand = {
    readonly kind: GroceryListKind;
};

// R1 to R3: my home or the other partner's, every product of the couple by aisle, missing or « on l'a ».
export class GetGroceryListUseCase {
    constructor(
        private readonly aisleRepository: GroceryAisleRepository,
        private readonly productRepository: GroceryProductRepository,
        private readonly missingProductRepository: GroceryMissingProductRepository,
    ) {}

    async execute(
        context: GroceriesExecutionContext,
        command: GetGroceryListCommand,
    ): Promise<GroceryListView> {
        const list = GroceryList.of(command.kind, context);
        const [aisles, products, missing] = await Promise.all([
            this.aisleRepository.findAll(context.coupleId),
            this.productRepository.findAll(context.coupleId),
            this.missingProductRepository.findByList(context.coupleId, list),
        ]);
        return toGroceryListView(command.kind, { aisles, products, missing });
    }
}
