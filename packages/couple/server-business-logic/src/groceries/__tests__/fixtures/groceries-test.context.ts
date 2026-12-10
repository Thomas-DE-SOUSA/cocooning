import { GroceriesCoupleGuardService } from '../../application/services/groceries-couple-guard.service';
import { CreateGroceryAisleUseCase } from '../../application/use-cases/create-grocery-aisle.use-case';
import { CreateGroceryProductUseCase } from '../../application/use-cases/create-grocery-product.use-case';
import { CreateStarterGroceryAislesUseCase } from '../../application/use-cases/create-starter-grocery-aisles.use-case';
import { DeleteGroceryAisleUseCase } from '../../application/use-cases/delete-grocery-aisle.use-case';
import { DeleteGroceryProductUseCase } from '../../application/use-cases/delete-grocery-product.use-case';
import { EditGroceryProductUseCase } from '../../application/use-cases/edit-grocery-product.use-case';
import { GetGroceryListSummaryUseCase } from '../../application/use-cases/get-grocery-list-summary.use-case';
import { GetGroceryListUseCase } from '../../application/use-cases/get-grocery-list.use-case';
import { MarkGroceryProductMissingUseCase } from '../../application/use-cases/mark-grocery-product-missing.use-case';
import { RenameGroceryAisleUseCase } from '../../application/use-cases/rename-grocery-aisle.use-case';
import { ReorderGroceryAislesUseCase } from '../../application/use-cases/reorder-grocery-aisles.use-case';
import { UnmarkGroceryProductMissingUseCase } from '../../application/use-cases/unmark-grocery-product-missing.use-case';
import { GroceriesTestFakes } from './groceries-test.fakes';

// Wires the use cases as the API does; configures the process-wide UUID generator: call
// `GroceryAisleId.resetForTests()` in afterEach.
export class GroceriesTestContext extends GroceriesTestFakes {
    groceriesCoupleGuardService(): GroceriesCoupleGuardService {
        return new GroceriesCoupleGuardService(this.pairedCoupleProvider);
    }

    getGroceryListUseCase(): GetGroceryListUseCase {
        return new GetGroceryListUseCase(
            this.aisleRepository,
            this.productRepository,
            this.missingProductRepository,
        );
    }

    getGroceryListSummaryUseCase(): GetGroceryListSummaryUseCase {
        return new GetGroceryListSummaryUseCase(this.missingProductRepository);
    }

    markGroceryProductMissingUseCase(): MarkGroceryProductMissingUseCase {
        return new MarkGroceryProductMissingUseCase(
            this.missingProductRepository,
            this.productPreconditions,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    unmarkGroceryProductMissingUseCase(): UnmarkGroceryProductMissingUseCase {
        return new UnmarkGroceryProductMissingUseCase(
            this.missingProductRepository,
            this.productPreconditions,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    createGroceryProductUseCase(): CreateGroceryProductUseCase {
        return new CreateGroceryProductUseCase(
            this.productRepository,
            this.missingProductRepository,
            this.aislePreconditions,
            this.productPreconditions,
            this.unitOfWork,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    editGroceryProductUseCase(): EditGroceryProductUseCase {
        return new EditGroceryProductUseCase(
            this.productRepository,
            this.aislePreconditions,
            this.productPreconditions,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    deleteGroceryProductUseCase(): DeleteGroceryProductUseCase {
        return new DeleteGroceryProductUseCase(
            this.productRepository,
            this.missingProductRepository,
            this.productPreconditions,
            this.unitOfWork,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    createGroceryAisleUseCase(): CreateGroceryAisleUseCase {
        return new CreateGroceryAisleUseCase(
            this.aisleRepository,
            this.aislePreconditions,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    renameGroceryAisleUseCase(): RenameGroceryAisleUseCase {
        return new RenameGroceryAisleUseCase(
            this.aisleRepository,
            this.aislePreconditions,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    reorderGroceryAislesUseCase(): ReorderGroceryAislesUseCase {
        return new ReorderGroceryAislesUseCase(
            this.aisleRepository,
            this.aislePreconditions,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    deleteGroceryAisleUseCase(): DeleteGroceryAisleUseCase {
        return new DeleteGroceryAisleUseCase(
            this.aisleRepository,
            this.aislePreconditions,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }

    createStarterGroceryAislesUseCase(): CreateStarterGroceryAislesUseCase {
        return new CreateStarterGroceryAislesUseCase(
            this.aisleRepository,
            this.productRepository,
            this.starterAisles,
            this.unitOfWork,
            this.dateTimeProvider,
            this.liveNotifier,
        );
    }
}
