import { Module } from '@nestjs/common';
import { GroceriesServiceModule } from './groceries-service.module';
import { GroceriesCoupleGuard } from './primary/couple';
import {
    CreateGroceryAisleController,
    CreateGroceryProductController,
    CreateStarterGroceryAislesController,
    DeleteGroceryAisleController,
    DeleteGroceryProductController,
    EditGroceryProductController,
    GetGroceryListController,
    GetGroceryListSummaryController,
    MarkGroceryProductMissingController,
    RenameGroceryAisleController,
    ReorderGroceryAislesController,
    UnmarkGroceryProductMissingController,
    WatchGroceryListController,
} from './primary/controllers';

// Order matters: /grocery-aisles/order and /grocery-aisles/starter before /grocery-aisles/:aisleId.
@Module({
    imports: [GroceriesServiceModule],
    controllers: [
        GetGroceryListSummaryController,
        GetGroceryListController,
        WatchGroceryListController,
        MarkGroceryProductMissingController,
        UnmarkGroceryProductMissingController,
        CreateGroceryProductController,
        EditGroceryProductController,
        DeleteGroceryProductController,
        CreateGroceryAisleController,
        CreateStarterGroceryAislesController,
        ReorderGroceryAislesController,
        RenameGroceryAisleController,
        DeleteGroceryAisleController,
    ],
    providers: [GroceriesCoupleGuard],
})
export class GroceriesModule {}
