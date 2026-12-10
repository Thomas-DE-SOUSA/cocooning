import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R7: a product taken out of the three lists.
export class GroceryProductDeletedEvent extends DomainEventBase<GroceryFactData> {
    static readonly EVENT_NAME = 'groceries.grocery-product.deleted' as const;

    constructor(params: GroceriesEventParams<GroceryFactData>) {
        super(
            toGroceriesDomainEventParams(
                GroceryProductDeletedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
