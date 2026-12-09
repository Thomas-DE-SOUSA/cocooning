import { Module } from '@nestjs/common';
import {
    GroceryAisleRepository,
    GroceryLiveNotifier,
    GroceryMissingProductRepository,
    GroceryProductRepository,
    PairedCoupleProvider,
} from '@cocooning/couple-server-business-logic/groceries';
import { GroceryLiveStreams } from './secondary/live';
import { PairedCouplePrismaProvider } from './secondary/providers';
import {
    GroceryAislePrismaRepository,
    GroceryMissingProductPrismaRepository,
    GroceryProductPrismaRepository,
} from './secondary/repositories';

// One GroceryLiveStreams for the whole API: the notifier the use cases tell and the source of the SSE streams.
const providers = [
    { provide: GroceryAisleRepository, useClass: GroceryAislePrismaRepository },
    {
        provide: GroceryProductRepository,
        useClass: GroceryProductPrismaRepository,
    },
    {
        provide: GroceryMissingProductRepository,
        useClass: GroceryMissingProductPrismaRepository,
    },
    { provide: PairedCoupleProvider, useClass: PairedCouplePrismaProvider },
    { provide: GroceryLiveStreams, useClass: GroceryLiveStreams },
    { provide: GroceryLiveNotifier, useExisting: GroceryLiveStreams },
];

@Module({
    providers,
    exports: providers.map(({ provide }) => provide),
})
export class GroceriesSecondaryModule {}
