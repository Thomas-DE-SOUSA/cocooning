import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R8: an aisle added by a partner; the starter set records none.
export class GroceryAisleCreatedEvent extends DomainEventBase<GroceryFactData> {
    static readonly EVENT_NAME = 'groceries.grocery-aisle.created' as const;

    constructor(params: GroceriesEventParams<GroceryFactData>) {
        super(
            toGroceriesDomainEventParams(
                GroceryAisleCreatedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
