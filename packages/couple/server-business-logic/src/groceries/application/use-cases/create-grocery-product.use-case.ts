import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type {
    DateTimeProvider,
    UnitOfWork,
} from '@cocooning/shared-kernel/ports';
import { changeOfEveryList } from '../../domain/models/grocery-change';
import type { GroceriesExecutionContext } from '../../domain/models/groceries-execution-context';
import { GroceryProduct } from '../../domain/models/grocery-product.aggregate';
import type { GroceryLiveNotifier } from '../../domain/ports/grocery-live-notifier';
import type { GroceryMissingProductRepository } from '../../domain/ports/grocery-missing-product.repository';
import type { GroceryProductRepository } from '../../domain/ports/grocery-product.repository';
import type { GroceryAislePreconditionService } from '../../domain/services/grocery-aisle-precondition.service';
import type { GroceryProductPreconditionService } from '../../domain/services/grocery-product-precondition.service';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';
import { GroceryProductName } from '../../domain/value-objects/grocery-product-name.vo';
import {
    type GroceryProductView,
    toGroceryProductView,
} from '../mappers/grocery-product-view.mapper';

export type CreateGroceryProductCommand = {
    readonly name: string;
    readonly aisleId: string;
    readonly missingIn: GroceryListKind | null;
};

// R5, R6: a new product of the couple in its aisle, missing right away in the list it was typed in; every list is told.
export class CreateGroceryProductUseCase {
    constructor(
        private readonly productRepository: GroceryProductRepository,
        private readonly missingProductRepository: GroceryMissingProductRepository,
        private readonly aislePreconditionService: GroceryAislePreconditionService,
        private readonly productPreconditionService: GroceryProductPreconditionService,
        private readonly unitOfWork: UnitOfWork,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly liveNotifier: GroceryLiveNotifier,
    ) {}

    async execute(
        context: GroceriesExecutionContext,
        command: CreateGroceryProductCommand,
    ): Promise<GroceryProductView> {
        await this.productPreconditionService.ensureProductRoomLeft(context);
        const name = GroceryProductName.create(command.name);
        await this.productPreconditionService.ensureNameFree(
            context,
            name,
            null,
        );
        const aisle = await this.aislePreconditionService.loadAisle(
            context,
            command.aisleId,
        );
        const now = this.dateTimeProvider.now();
        const lists = GroceryList.listedIn(command.missingIn, context);
        const product = GroceryProduct.add(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name,
                aisleId: aisle.id.getValue(),
            },
            lists[0] ?? null,
            now,
        );
        const missing = {
            productId: product.id.getValue(),
            markedBy: context.userId,
            markedAt: now,
        };
        await this.unitOfWork.run(async () => {
            await this.productRepository.save(product);
            await this.missingProductRepository.mark(
                context.coupleId,
                lists,
                missing,
                [],
            );
        });
        this.liveNotifier.notify([
            changeOfEveryList(context, product.id.getValue()),
        ]);
        return toGroceryProductView(product);
    }
}
