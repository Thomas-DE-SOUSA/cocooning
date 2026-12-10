import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R8
export class GroceryAisleDeletedEvent extends DomainEventBase<GroceryFactData> {
    static readonly EVENT_NAME = 'groceries.grocery-aisle.deleted' as const;

    constructor(params: GroceriesEventParams<GroceryFactData>) {
        super(
            toGroceriesDomainEventParams(
                GroceryAisleDeletedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
