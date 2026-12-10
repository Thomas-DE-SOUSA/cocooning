import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R2: « il manque » in « Chez nous » only, when the row is new; a « Chez moi » never records it (R1).
export class GroceryProductMarkedMissingEvent extends DomainEventBase<GroceryFactData> {
    static readonly EVENT_NAME =
        'groceries.grocery-product.marked-missing' as const;

    constructor(params: GroceriesEventParams<GroceryFactData>) {
        super(
            toGroceriesDomainEventParams(
                GroceryProductMarkedMissingEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
