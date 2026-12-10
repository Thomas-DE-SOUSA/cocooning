import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryProductCreatedData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R5, R6: a product added by a partner; the starter set records none.
export class GroceryProductCreatedEvent extends DomainEventBase<GroceryProductCreatedData> {
    static readonly EVENT_NAME = 'groceries.grocery-product.created' as const;

    constructor(params: GroceriesEventParams<GroceryProductCreatedData>) {
        super(
            toGroceriesDomainEventParams(
                GroceryProductCreatedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
