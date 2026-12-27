import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R2: « on l'a » in the home of the other partner only, when a row was there; one's own home never records it
// (decision 0087).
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
