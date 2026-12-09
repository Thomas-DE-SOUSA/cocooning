import type { FactoryProvider, Type } from '@nestjs/common';
import {
    GroceryAislePreconditionService,
    GroceryAisleRepository,
    GroceryLiveNotifier,
    GroceryMissingProductRepository,
    GroceryProductPreconditionService,
    GroceryProductRepository,
    StarterGroceryAislesService,
} from '@cocooning/couple-server-business-logic/groceries';
import { DateTimeProvider, UnitOfWork } from '@cocooning/shared-kernel/ports';

export type GroceriesDependencies = {
    readonly aisles: GroceryAisleRepository;
    readonly products: GroceryProductRepository;
    readonly missing: GroceryMissingProductRepository;
    readonly aislePreconditions: GroceryAislePreconditionService;
    readonly productPreconditions: GroceryProductPreconditionService;
    readonly starterAisles: StarterGroceryAislesService;
    readonly unitOfWork: UnitOfWork;
    readonly clock: DateTimeProvider;
    readonly live: GroceryLiveNotifier;
};

const DEPENDENCIES = [
    GroceryAisleRepository,
    GroceryProductRepository,
    GroceryMissingProductRepository,
    UnitOfWork,
    DateTimeProvider,
    GroceryLiveNotifier,
];

// The domain services are created inline, never providers (decision 0005).
const collect = (
    aisles: GroceryAisleRepository,
    products: GroceryProductRepository,
    missing: GroceryMissingProductRepository,
    unitOfWork: UnitOfWork,
    clock: DateTimeProvider,
    live: GroceryLiveNotifier,
): GroceriesDependencies => ({
    aisles,
    products,
    missing,
    aislePreconditions: new GroceryAislePreconditionService(aisles, products),
    productPreconditions: new GroceryProductPreconditionService(products),
    starterAisles: new StarterGroceryAislesService(aisles),
    unitOfWork,
    clock,
    live,
});

// A typed token: pairing one use case's token with another's factory does not compile.
export const groceriesUseCase = <T>(
    provide: Type<T>,
    build: (dependencies: GroceriesDependencies) => T,
): FactoryProvider<T> => ({
    provide,
    inject: DEPENDENCIES,
    useFactory: (...args: Parameters<typeof collect>) =>
        build(collect(...args)),
});
