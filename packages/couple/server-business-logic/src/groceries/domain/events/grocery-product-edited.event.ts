import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R7: a product renamed or moved to another aisle.
export class GroceryProductEditedEvent extends DomainEventBase<GroceryFactData> {
    static readonly EVENT_NAME = 'groceries.grocery-product.edited' as const;

    constructor(params: GroceriesEventParams<GroceryFactData>) {
        super(
            toGroceriesDomainEventParams(
                GroceryProductEditedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
