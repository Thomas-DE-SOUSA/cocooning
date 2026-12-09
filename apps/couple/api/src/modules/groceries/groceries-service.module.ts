import { Module } from '@nestjs/common';
import {
    GroceriesCoupleGuardService,
    PairedCoupleProvider,
} from '@cocooning/couple-server-business-logic/groceries';
import { AISLE_USE_CASES } from './groceries-aisle-use-cases';
import { LIST_USE_CASES } from './groceries-list-use-cases';
import { PRODUCT_USE_CASES } from './groceries-product-use-cases';
import { GroceriesSecondaryModule } from './groceries-secondary.module';

const useCases = [...LIST_USE_CASES, ...PRODUCT_USE_CASES, ...AISLE_USE_CASES];

// Decision 0006: the guard service reading pairing is a provider, injected where the couple of a request is needed.
const groceriesCoupleGuardService = {
    provide: GroceriesCoupleGuardService,
    inject: [PairedCoupleProvider],
    useFactory: (provider: PairedCoupleProvider) =>
        new GroceriesCoupleGuardService(provider),
};

@Module({
    imports: [GroceriesSecondaryModule],
    providers: [...useCases, groceriesCoupleGuardService],
    exports: [
        GroceriesSecondaryModule,
        ...useCases.map(({ provide }) => provide),
        GroceriesCoupleGuardService,
    ],
})
export class GroceriesServiceModule {}
