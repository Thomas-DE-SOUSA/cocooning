import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryCatalogGateway } from '../gateways/ports/grocery-catalog.gateway';
import type {
    GroceryCommand,
    GroceryFailureReport,
} from './grocery-command.view-model';

// What a sheet of « Rayons » sends its command through: the catalog, the list it was opened from, one command at a
// time, the toast of a refusal, and what follows a success (the sheet closes, the list is read again).
export type GroceryCatalogSheetContext = {
    readonly catalog: GroceryCatalogGateway;
    readonly kind: GroceryListKind;
    readonly run: <T>(
        command: GroceryCommand,
        work: () => Promise<Result<T, GroceryRefusal>>,
    ) => Promise<Result<T, GroceryRefusal>>;
    readonly pending: GroceryCommand | null;
    readonly report: GroceryFailureReport;
    readonly onDone: () => void;
};
