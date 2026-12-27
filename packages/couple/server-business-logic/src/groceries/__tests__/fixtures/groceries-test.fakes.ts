import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import {
    DeterministicDateTimeProvider,
    FakeUuidV7GeneratorProvider,
    InMemoryUnitOfWork,
} from '@cocooning/shared-kernel/testing';
import { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import type { GroceriesExecutionContext } from '../../domain/models/groceries-execution-context';
import { GroceryProduct } from '../../domain/models/grocery-product.aggregate';
import { GroceryAislePreconditionService } from '../../domain/services/grocery-aisle-precondition.service';
import { GroceryProductPreconditionService } from '../../domain/services/grocery-product-precondition.service';
import { StarterGroceryAislesService } from '../../domain/services/starter-grocery-aisles.service';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceryAisleName } from '../../domain/value-objects/grocery-aisle-name.vo';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';
import { GroceryProductName } from '../../domain/value-objects/grocery-product-name.vo';
import { FakePairedCoupleProvider } from '../secondary/adapters/fake-paired-couple.provider';
import { GroceryAisleInMemoryRepository } from '../secondary/adapters/grocery-aisle-in-memory.repository';
import { GroceryMissingProductInMemoryRepository } from '../secondary/adapters/grocery-missing-product-in-memory.repository';
import { GroceryOutboxInMemory } from '../secondary/adapters/grocery-outbox-in-memory';
import { GroceryProductInMemoryRepository } from '../secondary/adapters/grocery-product-in-memory.repository';
import { RecordingGroceryLiveNotifier } from '../secondary/adapters/recording-grocery-live-notifier';
import { NOW } from './groceries-test.data';

// The fakes of the groceries and the given steps; GroceriesTestContext adds the use cases.
export class GroceriesTestFakes {
    readonly dateTimeProvider = new DeterministicDateTimeProvider(NOW);
    readonly outbox = new GroceryOutboxInMemory();
    readonly aisleRepository = new GroceryAisleInMemoryRepository(this.outbox);
    readonly productRepository = new GroceryProductInMemoryRepository(
        this.outbox,
    );
    readonly missingProductRepository =
        new GroceryMissingProductInMemoryRepository(this.outbox);
    readonly pairedCoupleProvider = new FakePairedCoupleProvider();
    readonly liveNotifier = new RecordingGroceryLiveNotifier();
    readonly unitOfWork = new InMemoryUnitOfWork();
    protected readonly aislePreconditions = new GroceryAislePreconditionService(
        this.aisleRepository,
        this.productRepository,
    );
    protected readonly productPreconditions =
        new GroceryProductPreconditionService(this.productRepository);
    protected readonly starterAisles = new StarterGroceryAislesService(
        this.aisleRepository,
    );

    constructor() {
        GroceryAisleId.configure(new FakeUuidV7GeneratorProvider());
    }

    // An aisle of the couple, as if already in the database, last in the order of the shop unless placed.
    givenAisleOf(
        context: ExecutionContext,
        name = 'Conserves',
        position = this.aisleRepository.storedSnapshots.length,
    ): GroceryAisle {
        const aisle = GroceryAisle.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name: GroceryAisleName.create(name),
                position,
            },
            this.dateTimeProvider.now(),
        );
        this.aisleRepository.seed(aisle);
        return aisle;
    }

    // A product of the couple in the given aisle, as if already in the database, « on l'a » everywhere.
    givenProductOf(
        context: ExecutionContext,
        aisle: GroceryAisle,
        name = 'Thon en boîte',
    ): GroceryProduct {
        const product = GroceryProduct.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name: GroceryProductName.create(name),
                aisleId: aisle.id.getValue(),
            },
            this.dateTimeProvider.now(),
        );
        this.productRepository.seed(product);
        return product;
    }

    // « Il manque » in a list of the context, marked by its partner at the clock.
    async givenMissing(
        context: GroceriesExecutionContext,
        kind: GroceryListKind,
        product: GroceryProduct,
    ): Promise<void> {
        await this.missingProductRepository.mark(
            context.coupleId,
            [GroceryList.of(kind, context)],
            {
                productId: product.id.getValue(),
                markedBy: context.userId,
                markedAt: this.dateTimeProvider.now(),
            },
            [],
        );
    }
}
