import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R8: the order of the shop changed; its aggregate is the couple, whose aisles have one order.
export class GroceryAislesReorderedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'groceries.grocery-aisles.reordered' as const;

    constructor(params: GroceriesEventParams<null>) {
        super(
            toGroceriesDomainEventParams(
                GroceryAislesReorderedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
