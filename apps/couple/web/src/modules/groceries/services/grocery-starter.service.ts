import type { GroceriesModule } from '@cocooning/couple-client-infrastructure/shared';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryListReading } from '../view-models/grocery-list-page.view-model';

type ListReaders = Pick<
    GroceriesModule,
    'getGroceryList' | 'createStarterGroceryAisles'
>;

// R9: a couple without any aisle gets the starter aisles and products; the API is idempotent, then the list is read
// again. Called by the page, like the starter labels of the dates (decision 0078), never by an event between contexts.
export async function readListWithStarter(
    groceries: ListReaders,
    kind: GroceryListKind,
): Promise<GroceryListReading> {
    const list = await groceries.getGroceryList.execute(kind);
    if (!list.success || list.value.aisles.length > 0) return list;
    const starter = await groceries.createStarterGroceryAisles.execute();
    if (!starter.success) return starter;
    return groceries.getGroceryList.execute(kind);
}
