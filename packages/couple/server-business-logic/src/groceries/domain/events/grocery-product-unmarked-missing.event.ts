import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R2: « on l'a » in « Chez nous » only, when a row was there; a « Chez moi » never records it (R1).
export class GroceryProductUnmarkedMissingEvent extends DomainEventBase<GroceryFactData> {
    static readonly EVENT_NAME =
        'groceries.grocery-product.unmarked-missing' as const;

    constructor(params: GroceriesEventParams<GroceryFactData>) {
        super(
            toGroceriesDomainEventParams(
                GroceryProductUnmarkedMissingEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
